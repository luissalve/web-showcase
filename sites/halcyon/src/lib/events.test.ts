import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { PERIOD, statusOf } from './field.ts';
import { statusEvents } from './events.ts';
import { HERO_SITES, siteRisk } from './sites.ts';

describe('statusEvents', () => {
  const events = statusEvents(HERO_SITES, 0, PERIOD);

  it('finds real crossings over one period', () => {
    assert.ok(events.length >= 8, `only ${events.length} events`);
  });

  it('is ordered in time and never reports a change to the same status', () => {
    for (let i = 1; i < events.length; i += 1) assert.ok(events[i].t >= events[i - 1].t);
    for (const event of events) assert.notEqual(event.from, event.to);
  });

  it('chains per site: each event starts where the last one ended', () => {
    for (const site of HERO_SITES) {
      let current = statusOf(siteRisk(site, 0));
      for (const event of events.filter((e) => e.siteId === site.id)) {
        assert.equal(event.from, current);
        current = event.to;
      }
      assert.equal(current, statusOf(siteRisk(site, PERIOD)));
    }
  });

  it('carries the field value at the moment of the change, in the new status', () => {
    for (const event of events) assert.equal(statusOf(event.value), event.to);
  });

  it('returns nothing for an empty or reversed window', () => {
    assert.deepEqual(statusEvents(HERO_SITES, 5, 5), []);
    assert.deepEqual(statusEvents(HERO_SITES, 6, 5), []);
  });

  it('splits cleanly: two halves give the same events as the whole', () => {
    const half = PERIOD / 2;
    const joined = [...statusEvents(HERO_SITES, 0, half), ...statusEvents(HERO_SITES, half, PERIOD)];
    assert.deepEqual(joined.map((e) => e.id), events.map((e) => e.id));
  });
});
