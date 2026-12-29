// Ejecutar con `npm test` (Node 22.18+ lee TypeScript directamente).
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

const store = new Map();
globalThis.localStorage = {
  getItem: (k) => store.get(k) ?? null,
  setItem: (k, v) => store.set(k, v),
  removeItem: (k) => store.delete(k),
};
globalThis.window = new EventTarget();
const { CartManager, toOrderPayload, hasTooManyPlans } = await import('../src/lib/cart.ts');

const product = { kind: 'product', id: 1, name: 'Script', price: 25 };
const plan = { kind: 'plan', id: 1, name: 'Plan', price: 60 };
// Como responde GET /products: planes primero, con id numérico; productos con id de texto.
const catalog = [
  { id: 1, name: 'Plan', price: '60.00', _isPlan: true },
  { id: 2, name: 'Plan 2', price: '90.00', _isPlan: true },
  { id: '1', name: 'Script', price: '25.00' },
];
const keys = () => CartManager.get().map((i) => `${i.kind}-${i.id}`);
const legacy = (items) => store.set('welin_cart', JSON.stringify(items));

beforeEach(() => store.clear());

test('producto y plan con el mismo id conviven y se quitan por separado', () => {
  assert.equal(CartManager.add(product), 'added');
  assert.equal(CartManager.add(plan), 'added');
  assert.deepEqual(keys(), ['product-1', 'plan-1']);
  CartManager.remove(plan);
  assert.deepEqual(keys(), ['product-1']);
});

test('detecta duplicados aunque el id llegue como texto', () => {
  CartManager.add({ ...product, id: '1' });
  assert.equal(CartManager.add(product), 'duplicate');
});

test('solo admite un plan', () => {
  CartManager.add(plan);
  assert.equal(CartManager.add({ ...plan, id: 2 }), 'plan-limit');
  assert.equal(CartManager.add(plan), 'duplicate');
  assert.equal(CartManager.count(), 1);
});

test('sync usa el nombre y el precio del artículo correcto y quita lo retirado', () => {
  CartManager.add({ ...product, price: 0.01, name: 'x' });
  CartManager.add({ ...plan, price: 0.01, name: 'x' });
  CartManager.add({ ...product, id: 9 });
  assert.deepEqual(CartManager.sync(catalog).map((i) => [i.name, i.price]), [['Script', 25], ['Plan', 60]]);
});

test('sync vacía el carrito guardado si nada sigue a la venta', () => {
  CartManager.add({ ...product, id: 9 });
  CartManager.sync(catalog);
  assert.equal(CartManager.count(), 0);
});

test('distingue planes y productos en carritos antiguos', () => {
  legacy([{ id: '1', name: 'Script', price: 25 }, { id: 1, name: 'Plan', price: 60 }]);
  assert.deepEqual(keys(), ['product-1', 'plan-1']);
  assert.equal(CartManager.add(product), 'duplicate');
});

test('carrito antiguo con dos planes: se conserva y se avisa', () => {
  legacy([{ id: 1, name: 'Plan', price: 60 }, { id: 2, name: 'Plan 2', price: 90 }]);
  assert.equal(hasTooManyPlans(CartManager.sync(catalog)), true);
});

test('un carrito dañado se trata como vacío', () => {
  store.set('welin_cart', '{"a":1}');
  assert.deepEqual(CartManager.get(), []);
  legacy([null, { id: 'abc' }]);
  assert.deepEqual(CartManager.get(), []);
});

test('la orden mixta separa productos y plan', () => {
  assert.deepEqual(toOrderPayload([product, plan]), { items: [{ product_id: 1, quantity: 1 }], plan: { plan_id: 1 } });
  assert.equal(toOrderPayload([product]).plan, undefined);
  assert.deepEqual(toOrderPayload([plan]).items, []);
});
