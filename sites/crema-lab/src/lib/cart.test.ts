import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { EMPTY_CART, addItem, cartCount, cartTotal, decrementItem, removeItem } from './cart.ts';

const cortado = { id: 'cortado', name: 'Cortado', priceCents: 420 };
const matcha = { id: 'matcha', name: 'Matcha Oat', priceCents: 560 };

describe('cart', () => {
  it('starts empty', () => {
    assert.equal(cartCount(EMPTY_CART), 0);
    assert.equal(cartTotal(EMPTY_CART), 0);
  });

  it('adds a line and increments an existing one', () => {
    const one = addItem(EMPTY_CART, cortado);
    const two = addItem(one, cortado);
    assert.equal(two.lines.length, 1);
    assert.equal(two.lines[0].quantity, 2);
    assert.equal(cartCount(two), 2);
  });

  it('keeps lines in the order they were added', () => {
    const cart = addItem(addItem(addItem(EMPTY_CART, cortado), matcha), cortado);
    assert.deepEqual(cart.lines.map((l) => l.id), ['cortado', 'matcha']);
  });

  it('totals in cents', () => {
    const cart = addItem(addItem(addItem(EMPTY_CART, cortado), matcha), cortado);
    assert.equal(cartTotal(cart), 420 * 2 + 560);
  });

  it('never mutates the previous state', () => {
    const one = addItem(EMPTY_CART, cortado);
    addItem(one, matcha);
    assert.equal(one.lines.length, 1);
    assert.equal(EMPTY_CART.lines.length, 0);
    assert.ok(Object.isFrozen(EMPTY_CART.lines) || EMPTY_CART.lines.length === 0);
  });

  it('decrements and drops a line at zero', () => {
    const two = addItem(addItem(EMPTY_CART, cortado), cortado);
    const one = decrementItem(two, 'cortado');
    assert.equal(one.lines[0].quantity, 1);
    assert.equal(decrementItem(one, 'cortado').lines.length, 0);
  });

  it('removes a whole line', () => {
    const cart = addItem(addItem(addItem(EMPTY_CART, cortado), cortado), matcha);
    const next = removeItem(cart, 'cortado');
    assert.deepEqual(next.lines.map((l) => l.id), ['matcha']);
  });

  it('ignores unknown ids', () => {
    const cart = addItem(EMPTY_CART, cortado);
    assert.equal(removeItem(cart, 'nope'), cart);
    assert.equal(decrementItem(cart, 'nope'), cart);
  });
});
