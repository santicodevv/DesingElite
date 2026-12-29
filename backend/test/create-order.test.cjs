// Ejecutar con `npm test` (compila antes). PayPal y la base de datos son falsos: no hay red ni pagos.
require('reflect-metadata');
const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { ValidationPipe } = require('@nestjs/common');
const { PaymentsService } = require('../dist/modules/payments/payments.service');
const { CreateOrderDto } = require('../dist/modules/payments/dto/create-order.dto');

console.log = () => {};

// El producto 1 y el plan 1 comparten id a propósito. products.id es bigint => string.
const PRODUCTS = [
  { id: '1', name: 'Script real', price: '25.00', visible: true },
  { id: '2', name: 'Script oculto', price: '10.00', visible: false },
  { id: '3', name: 'Script gratis', price: '0.00', visible: true },
];
const PLANS = [
  { id: 1, name: 'Plan real', price: '60.00', is_active: true },
  { id: 2, name: 'Plan inactivo', price: '5.00', is_active: false },
];
const user = { id: 7, username: 'tester' };

let service, sent, purchases, licensed, assigned, notified;

beforeEach(() => {
  sent = []; purchases = []; licensed = []; assigned = []; notified = [];
  const paypal = {
    orders: {
      createOrder: async ({ body }) => {
        sent.push(body);
        return { result: { id: 'ORDER', status: 'CREATED', links: [{ rel: 'approve', href: 'https://paypal.test' }] } };
      },
      // OJO: captureOrder lee `response.body` como objeto, pero en el SDK real `body` es texto
      // y el objeto está en `result`. Este doble no cubre ese fallo.
      captureOrder: async () => ({
        body: { status: 'COMPLETED', purchaseUnits: [{ payments: { captures: [{ id: 'CAP' }] } }] },
      }),
    },
  };
  const productRepo = {
    find: async ({ where }) => PRODUCTS.filter(
      (p) => where.id.value.map(String).includes(p.id) && p.visible === where.visible),
  };
  const planRepo = {
    findOne: async ({ where }) => PLANS.find((p) => p.id === where.id && p.is_active === where.is_active) || null,
  };
  const purchaseRepo = {
    create: (p) => p,
    save: async (p) => { purchases.push(p); return { id: purchases.length, ...p }; },
  };
  service = new PaymentsService(
    paypal,
    { addProduct: async (...a) => licensed.push(a) },
    {},
    { assignPlan: async (...a) => assigned.push(a) },
    { sendPurchaseNotification: async (n) => notified.push(n) },
    {},
    purchaseRepo,
    productRepo,
    planRepo,
  );
});

// Mismas opciones que main.ts
const pipe = new ValidationPipe({
  whitelist: true, forbidNonWhitelisted: true, transform: true,
  transformOptions: { enableImplicitConversion: true },
});
const order = async (body) =>
  service.createOrder(user, await pipe.transform(body, { type: 'body', metatype: CreateOrderDto }));
const itemTotal = () => sent[0].purchaseUnits[0].amount.breakdown.itemTotal.value;

test('ignora el precio y el nombre alterados de un producto, también al capturar', async () => {
  await order({ items: [{ product_id: '1', name: 'Falso', price: 0.01, quantity: 2 }] });
  assert.equal(itemTotal(), '50.00');
  assert.equal(sent[0].purchaseUnits[0].amount.value, '53.00'); // + 5.4 % + 0.30
  assert.deepEqual(sent[0].purchaseUnits[0].items, [
    { name: 'Script real', quantity: '2', unitAmount: { currencyCode: 'USD', value: '25.00' } },
  ]);
  await service.captureOrder(user, 'ORDER');
  assert.equal(purchases[0].original_price, 50);
  assert.equal(notified[0].items[0].name, 'Script real');
});

test('ignora el precio y el nombre alterados de un plan', async () => {
  await order({ plan: { plan_id: 1, name: 'Falso', price: 0.01 } });
  assert.equal(itemTotal(), '60.00');
  assert.equal(sent[0].purchaseUnits[0].items[0].name, 'Plan real');
});

test('acepta solo ids, sin nombre ni precio', async () => {
  await order({ items: [{ product_id: 1, quantity: 1 }], plan: { plan_id: 1 } });
  assert.equal(itemTotal(), '85.00');
});

test('plan con el mismo id que un producto: solo asigna el plan', async () => {
  await order({ plan: { plan_id: 1 } });
  await service.captureOrder(user, 'ORDER');
  assert.deepEqual(assigned, [[7, 1, 'purchase']]);
  assert.deepEqual(licensed, []);
  assert.equal(purchases.length, 1);
  assert.equal(purchases[0].plan_id, 1);
  assert.equal(purchases[0].product_id, undefined);
});

test('producto con el mismo id que un plan: solo entrega el producto', async () => {
  await order({ items: [{ product_id: 1, quantity: 1 }] });
  await service.captureOrder(user, 'ORDER');
  assert.deepEqual(licensed, [[7, 1, null, 'purchase']]);
  assert.deepEqual(assigned, []);
});

test('orden mixta con el mismo id: entrega producto y plan con sus precios', async () => {
  await order({ items: [{ product_id: 1, quantity: 1 }], plan: { plan_id: 1 } });
  await service.captureOrder(user, 'ORDER');
  assert.deepEqual(licensed, [[7, 1, null, 'purchase']]);
  assert.deepEqual(assigned, [[7, 1, 'purchase']]);
  assert.deepEqual(purchases.map((p) => p.original_price), [25, 60]);
});

for (const [name, body, message] of [
  ['producto inexistente', { items: [{ product_id: 99, quantity: 1 }] }, /producto 99 no existe/],
  ['producto oculto', { items: [{ product_id: 2, quantity: 1 }] }, /producto 2 no existe/],
  ['producto gratuito', { items: [{ product_id: 3, quantity: 1 }] }, /gratuito/],
  ['producto oculto junto a uno válido', { items: [{ product_id: 1, quantity: 1 }, { product_id: 2, quantity: 1 }] }, /producto 2 no existe/],
  ['plan inexistente', { plan: { plan_id: 99 } }, /plan 99 no existe/],
  ['plan inactivo', { plan: { plan_id: 2 } }, /plan 2 no existe/],
  ['orden vacía', { items: [] }, /Must provide/],
  ['cantidad fraccionaria', { items: [{ product_id: 1, quantity: 1.5 }] }, /Bad Request/],
  ['cantidad negativa', { items: [{ product_id: 1, quantity: -1 }] }, /Bad Request/],
]) {
  test(`rechaza ${name} sin llamar a PayPal`, async () => {
    await assert.rejects(order(body), (e) => e.getStatus() === 400 && message.test(e.message));
    assert.equal(sent.length, 0);
  });
}
