import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { CADENCES, GRINDS, ROASTS, SIZES, describeSubscription, priceCents, savingPercent } from './pricing.ts';

const base = { roast: 'house', grind: 'filter', size: 250, cadence: 'weekly' } as const;

describe('subscription pricing', () => {
  it('offers the choices the page shows', () => {
    assert.equal(ROASTS.length, 3);
    assert.equal(GRINDS.length, 5);
    assert.deepEqual(SIZES.map((s) => s.grams), [250, 500, 1000]);
    assert.equal(CADENCES.length, 3);
  });

  it('returns whole cents', () => {
    for (const roast of ROASTS) {
      for (const size of SIZES) {
        for (const cadence of CADENCES) {
          const price = priceCents({ roast: roast.id, grind: 'whole', size: size.grams, cadence: cadence.id });
          assert.ok(Number.isInteger(price) && price > 0);
        }
      }
    }
  });

  it('charges the list price for the smallest weekly bag', () => {
    assert.equal(priceCents(base), 1500);
  });

  it('charges more for the bean that costs more', () => {
    assert.ok(priceCents({ ...base, roast: 'fruit' }) > priceCents({ ...base, roast: 'house' }));
    assert.ok(priceCents({ ...base, roast: 'house' }) > priceCents({ ...base, roast: 'dark' }));
  });

  it('discounts bigger bags per gram', () => {
    const per = (grams: 250 | 500 | 1000) => priceCents({ ...base, size: grams }) / grams;
    assert.ok(per(500) < per(250));
    assert.ok(per(1000) < per(500));
  });

  it('discounts longer cadences', () => {
    const weekly = priceCents(base);
    const fortnightly = priceCents({ ...base, cadence: 'fortnightly' });
    const monthly = priceCents({ ...base, cadence: 'monthly' });
    assert.ok(weekly > fortnightly && fortnightly > monthly);
  });

  it('does not price the grind', () => {
    assert.equal(priceCents({ ...base, grind: 'espresso' }), priceCents({ ...base, grind: 'whole' }));
  });

  it('rejects input it does not know', () => {
    assert.throws(() => priceCents({ ...base, roast: 'burnt' as never }), RangeError);
    assert.throws(() => priceCents({ ...base, grind: 'dust' as never }), RangeError);
    assert.throws(() => priceCents({ ...base, size: 300 as never }), RangeError);
    assert.throws(() => priceCents({ ...base, cadence: 'daily' as never }), RangeError);
  });

  it('reports the saving against the list price', () => {
    assert.equal(savingPercent(base), 0);
    assert.ok(savingPercent({ ...base, size: 1000, cadence: 'monthly' }) > 10);
  });

  it('writes a one-line summary', () => {
    const line = describeSubscription({ roast: 'house', grind: 'espresso', size: 500, cadence: 'fortnightly' });
    assert.match(line, /500 g/);
    assert.match(line, /House/);
    assert.match(line, /espresso/i);
    assert.match(line, /fortnight|two weeks/i);
  });
});
