import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { fieldAt, PERIOD } from './field.ts';
import { BAR_COUNT, forecastBars, hourlySeries, HOURS_PER_PERIOD } from './forecast.ts';
import { HERO_SITES, siteRisk } from './sites.ts';

describe('forecast', () => {
  it('gives 24 bars where bar k is the field at t + k * PERIOD / 24', () => {
    const site = HERO_SITES[3];
    for (const t of [0, 1.7, 3.1, 9.9, 20]) {
      const bars = forecastBars(site, t);
      assert.equal(bars.length, BAR_COUNT);
      assert.equal(BAR_COUNT, 24);
      for (let k = 0; k < BAR_COUNT; k += 1) {
        assert.equal(bars[k], fieldAt(site.fx, site.fy, t + (k * PERIOD) / 24));
      }
    }
  });

  it('is deterministic for the same site and time', () => {
    const a = forecastBars(HERO_SITES[1], 4.25);
    const b = forecastBars(HERO_SITES[1], 4.25);
    assert.deepEqual(a, b);
  });

  it('scrolls: a bar step later, every bar moves one place left', () => {
    const site = HERO_SITES[0];
    const step = PERIOD / 24;
    const now = forecastBars(site, 2);
    const later = forecastBars(site, 2 + step);
    for (let k = 0; k < 23; k += 1) assert.ok(Math.abs(later[k] - now[k + 1]) < 1e-9);
  });

  it('the hourly series spans 48 h: 48 hours is exactly one period', () => {
    assert.equal(HOURS_PER_PERIOD, 48);
    const series = hourlySeries(0.79, 0.47, 5, 48);
    assert.equal(series.length, 48);
    const wrapped = hourlySeries(0.79, 0.47, 5 + PERIOD, 48);
    for (let i = 0; i < 48; i += 1) assert.ok(Math.abs(series[i] - wrapped[i]) < 1e-9);
  });

  it('hour h of the series is the field h hours ahead', () => {
    const series = hourlySeries(0.6, 0.6, 1.5, 6);
    for (let h = 0; h < 6; h += 1) {
      assert.equal(series[h], fieldAt(0.6, 0.6, 1.5 + (h * PERIOD) / 48));
    }
  });

  it('siteRisk reads the same value as the field at the site', () => {
    for (const site of HERO_SITES) assert.equal(siteRisk(site, 6.2), fieldAt(site.fx, site.fy, 6.2));
  });
});
