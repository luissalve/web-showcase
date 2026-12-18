import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  ANNUAL_DISCOUNT,
  ENTERPRISE_FROM,
  MAX_SITES,
  SANDBOX_SITES,
  TIERS,
  clampSites,
  operationsEstimate,
  recommendedPlan,
} from './pricing.ts';

const rateOf = (index: number) => TIERS[index].perSite;

describe('pricing', () => {
  it('prices the first tier per site', () => {
    const quote = operationsEstimate(1, 'monthly');
    assert.equal(quote.total, rateOf(0));
    assert.equal(quote.sites, 1);
  });

  it('charges graduated tiers at the boundaries', () => {
    const first = TIERS[0].upTo;
    const second = TIERS[1].upTo;
    assert.equal(operationsEstimate(first, 'monthly').total, first * rateOf(0));
    assert.equal(operationsEstimate(first + 1, 'monthly').total, first * rateOf(0) + rateOf(1));
    assert.equal(
      operationsEstimate(second, 'monthly').total,
      first * rateOf(0) + (second - first) * rateOf(1),
    );
    assert.equal(
      operationsEstimate(second + 1, 'monthly').total,
      first * rateOf(0) + (second - first) * rateOf(1) + rateOf(2),
    );
  });

  it('applies the annual discount per month and rounds to whole dollars', () => {
    const monthly = operationsEstimate(37, 'monthly');
    const annual = operationsEstimate(37, 'annual');
    // 10 sites at $38 and 27 at $29 is $1,163; 18% off is $953.66, shown as $954.
    assert.equal(monthly.total, 1163);
    assert.equal(annual.total, 954);
    assert.equal(annual.total, Math.round(monthly.total * (1 - ANNUAL_DISCOUNT)));
    assert.equal(annual.saving, 209);
    assert.equal(monthly.saving, 0);
  });

  it('reports the blended per-site price to the cent', () => {
    // 10 sites at $38 and 10 at $29 is $670, or $33.50 a site.
    const quote = operationsEstimate(20, 'monthly');
    assert.equal(quote.total, 670);
    assert.equal(quote.perSite, 33.5);
    assert.equal(operationsEstimate(37, 'monthly').perSite, 31.43);
  });

  it('keeps charging the last rate beyond the self-serve range, as a floor', () => {
    // 10 at $38, 40 at $29 and 150 at $21 is $4,690; every site after that adds $21.
    assert.equal(operationsEstimate(200, 'monthly').total, 4690);
    assert.equal(operationsEstimate(201, 'monthly').total, 4711);
    assert.equal(operationsEstimate(250, 'monthly').total, 5740);
    assert.equal(operationsEstimate(250, 'annual').total, 4707);
  });

  it('flags enterprise volumes instead of quoting them', () => {
    assert.equal(operationsEstimate(ENTERPRISE_FROM, 'monthly').enterprise, false);
    assert.equal(operationsEstimate(ENTERPRISE_FROM + 1, 'monthly').enterprise, true);
    assert.equal(operationsEstimate(MAX_SITES, 'annual').enterprise, true);
  });

  it('recommends one plan for every site count: sandbox to 3, operations to 200, enterprise beyond', () => {
    assert.equal(SANDBOX_SITES, 3);
    assert.equal(ENTERPRISE_FROM, 200);
    assert.equal(MAX_SITES, 250);
    for (let sites = 1; sites <= 250; sites += 1) {
      const expected = sites <= 3 ? 'sandbox' : sites <= 200 ? 'ops' : 'enterprise';
      assert.equal(recommendedPlan(sites), expected, `${sites} sites`);
    }
  });

  it('clamps the slider to a sensible range', () => {
    assert.equal(clampSites(-4), 1);
    assert.equal(clampSites(0), 1);
    assert.equal(clampSites(12.6), 13);
    assert.equal(clampSites(10_000), MAX_SITES);
    assert.equal(clampSites(Number.NaN), SANDBOX_SITES);
  });
});
