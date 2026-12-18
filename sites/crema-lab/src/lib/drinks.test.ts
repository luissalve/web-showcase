import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { contrastRatio } from './colour.ts';
import { ALSO_ON_THE_BAR, DRINKS, MENU_FILTERS, filterByCategory, formatPrice } from './drinks.ts';

const HEX = /^#[0-9A-F]{6}$/i;
const AA_NORMAL_TEXT = 4.5;

describe('drinks', () => {
  it('has five drinks for the five places on the tray, each with its own id and colour', () => {
    assert.equal(DRINKS.length, 5);
    assert.equal(new Set(DRINKS.map((drink) => drink.id)).size, DRINKS.length);
    assert.equal(new Set(DRINKS.map((drink) => drink.bg)).size, DRINKS.length);
  });

  it('pairs every drink colour with an ink that passes contrast for body text', () => {
    for (const drink of DRINKS) {
      assert.match(drink.bg, HEX);
      assert.match(drink.ink, HEX);
      assert.ok(contrastRatio(drink.ink, drink.bg) >= AA_NORMAL_TEXT, `${drink.id}: ${contrastRatio(drink.ink, drink.bg)}`);
    }
  });

  it('prices everything in whole cents above zero', () => {
    for (const item of [...DRINKS, ...ALSO_ON_THE_BAR]) {
      assert.ok(Number.isInteger(item.priceCents) && item.priceCents > 0);
    }
  });

  it('keeps every item when the filter is "all" and only the matching category otherwise', () => {
    assert.equal(filterByCategory(DRINKS, 'all'), DRINKS);
    assert.deepEqual(filterByCategory(DRINKS, 'espresso').map((drink) => drink.id), ['espresso']);
    assert.deepEqual(filterByCategory(DRINKS, 'milk').map((drink) => drink.id), ['cortado', 'flat-white']);
    assert.deepEqual(filterByCategory(DRINKS, 'none').map((drink) => drink.id), ['matcha', 'cocoa']);
    assert.deepEqual(filterByCategory([], 'milk'), []);
  });

  it('offers a chip for every category in use, and none that would empty the menu', () => {
    for (const filter of MENU_FILTERS) {
      assert.ok(filterByCategory(DRINKS, filter.id).length > 0, filter.label);
    }
    for (const drink of DRINKS) {
      assert.ok(MENU_FILTERS.some((filter) => filter.id === drink.category), drink.id);
    }
  });

  it('writes prices in dollars with two decimals', () => {
    assert.equal(formatPrice(560), '$5.60');
    assert.equal(formatPrice(300), '$3.00');
    assert.equal(formatPrice(5), '$0.05');
    assert.equal(formatPrice(1234), '$12.34');
  });
});
