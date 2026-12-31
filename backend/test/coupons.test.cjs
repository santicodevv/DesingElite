// A qué parte del carrito se aplica cada cupón. Ejecutar con `npm test`.
require('reflect-metadata');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { CouponsService } = require('../dist/modules/coupons/coupons.service');

const coupon = (extra) => ({
  code: 'X', status: 'active', discount_type: 'percentage', discount_value: '10.00', min_purchase: '0.00',
  current_uses: 0, start_date: new Date(0), end_date: new Date('2999-01-01'), applies_to: 'all', ...extra,
});
const quote = (c, lines) =>
  new CouponsService({ findOne: async ({ where }) => (where.code === c.code ? c : null) }).quote('X', lines);

// El producto 1 y el plan 1 comparten id a propósito
const moto = { kind: 'product', id: 1, category: 'motorcycles', amount: 20 };
const script = { kind: 'product', id: 2, category: 'scripts', amount: 30 };
const plan = { kind: 'plan', id: 1, amount: 50 };
const cart = [moto, script, plan];

for (const [name, extra, expected] of [
  ['todo el carrito', {}, 10],
  ['una categoría', { applies_to: 'categories', categories: ['motorcycles'] }, 2],
  ['un producto, no el plan con el mismo id', { applies_to: 'products', product_ids: ['1'] }, 2],
  ['un plan, no el producto con el mismo id', { applies_to: 'plans', plan_ids: [1] }, 5],
  ['todos los productos si no se eligió ninguno', { applies_to: 'products', product_ids: null }, 5],
  ['fijo, sin pasar del importe elegible', { applies_to: 'categories', categories: ['motorcycles'], discount_type: 'fixed', discount_value: '35.00' }, 20],
]) {
  test(`descuenta ${name}`, async () => {
    assert.equal((await quote(coupon(extra), cart)).discount, expected);
  });
}

test('rechaza el cupón si nada del carrito entra en él', async () => {
  await assert.rejects(quote(coupon({ applies_to: 'categories', categories: ['cars'] }), cart), /no se aplica/);
});

test('la compra mínima cuenta todo el carrito', async () => {
  const c = coupon({ applies_to: 'categories', categories: ['motorcycles'], min_purchase: '100.00' });
  assert.equal((await quote(c, cart)).discount, 2);
  await assert.rejects(quote(c, [moto]), /Minimum purchase/);
});
