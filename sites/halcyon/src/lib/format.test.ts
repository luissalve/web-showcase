import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { formatRisk, leadLabel, minutesToClock } from './format.ts';

describe('format', () => {
  it('writes lead times in hours and minutes', () => {
    assert.equal(leadLabel(260), '4 h 20 min');
    assert.equal(leadLabel(75), '1 h 15 min');
    assert.equal(leadLabel(120), '2 h');
    assert.equal(leadLabel(45), '45 min');
    assert.equal(leadLabel(0), '0 min');
  });

  it('writes clock times and wraps past midnight', () => {
    assert.equal(minutesToClock(4 * 60 + 10), '04:10');
    assert.equal(minutesToClock(24 * 60 + 5), '00:05');
    assert.equal(minutesToClock(-30), '23:30');
  });

  it('truncates risk scores so the number never contradicts its status', () => {
    assert.equal(formatRisk(0.699), '0.69');
    assert.equal(formatRisk(0.7), '0.70');
    assert.equal(formatRisk(0.45), '0.45');
    assert.equal(formatRisk(0.4499), '0.44');
    assert.equal(formatRisk(0), '0.00');
    assert.equal(formatRisk(1), '1.00');
  });
});
