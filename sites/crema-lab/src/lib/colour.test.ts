import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { contrastRatio, mixHex, parseHex, toHex } from './colour.ts';
import { DRINKS, ESPRESSO_BROWN, TRAVERTINE, filterByCategory, formatPrice, ALSO_ON_THE_BAR } from './drinks.ts';

describe('colour', () => {
  it('parses and formats hex', () => {
    assert.deepEqual(parseHex('#BCD88C'), [188, 216, 140]);
    assert.equal(toHex([188, 216, 140]), '#bcd88c');
    assert.throws(() => parseHex('nope'));
  });

  it('mixes channel by channel', () => {
    assert.equal(mixHex('#000000', '#ffffff', 0), '#000000');
    assert.equal(mixHex('#000000', '#ffffff', 1), '#ffffff');
    assert.equal(mixHex('#000000', '#ffffff', 0.5), '#808080');
    assert.equal(mixHex('#102030', '#102030', 0.37), '#102030');
  });

  it('clamps the mix amount', () => {
    assert.equal(mixHex('#000000', '#ffffff', -4), '#000000');
    assert.equal(mixHex('#000000', '#ffffff', 9), '#ffffff');
  });

  it('computes WCAG contrast', () => {
    assert.equal(contrastRatio('#000000', '#ffffff').toFixed(2), '21.00');
    assert.equal(contrastRatio('#777777', '#777777').toFixed(2), '1.00');
    assert.ok(Math.abs(contrastRatio('#ffffff', '#767676') - 4.54) < 0.02);
  });
});

describe('drink palette', () => {
  it('keeps every ink at 7:1 or better on its own background', () => {
    for (const drink of DRINKS) {
      const ratio = contrastRatio(drink.ink, drink.bg);
      assert.ok(ratio >= 7, `${drink.id}: ${ratio.toFixed(2)}`);
    }
  });

  it('keeps cream and espresso readable against each other', () => {
    assert.ok(contrastRatio(TRAVERTINE, ESPRESSO_BROWN) >= 7);
  });

  it('filters by category', () => {
    assert.equal(filterByCategory(DRINKS, 'all').length, 5);
    assert.deepEqual(filterByCategory(DRINKS, 'milk').map((d) => d.id), ['cortado', 'flat-white']);
    assert.deepEqual(filterByCategory(DRINKS, 'none').map((d) => d.id), ['matcha', 'cocoa']);
    assert.ok(filterByCategory(ALSO_ON_THE_BAR, 'milk').length === 0);
  });

  it('formats prices', () => {
    assert.equal(formatPrice(330), '$3.30');
    assert.equal(formatPrice(1005), '$10.05');
    assert.equal(formatPrice(0), '$0.00');
  });
});
