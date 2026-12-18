import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { describeRule, firstTriggerHour, hourKinds, triggeredHours } from './rules.ts';

describe('rules', () => {
  const series = [0.2, 0.8, 0.8, 0.8, 0.3, 0.9, 0.9, 0.2];

  it('counts the hours that sit inside a run of at least N hours at or above the threshold', () => {
    assert.equal(triggeredHours(series, 0.7, 1), 5);
    assert.equal(triggeredHours(series, 0.7, 2), 5);
    assert.equal(triggeredHours(series, 0.7, 3), 3);
  });

  it('returns 0 when N is longer than any run', () => {
    assert.equal(triggeredHours(series, 0.7, 4), 0);
    assert.equal(triggeredHours(series, 0.7, 6), 0);
  });

  it('treats a threshold equal to a sample as met', () => {
    assert.equal(triggeredHours([0.5, 0.7, 0.7, 0.4], 0.7, 2), 2);
    assert.equal(triggeredHours([0.5, 0.7, 0.7, 0.4], 0.7000001, 1), 0);
  });

  it('handles empty input and non-positive durations safely', () => {
    assert.equal(triggeredHours([], 0.5, 3), 0);
    assert.equal(triggeredHours(series, 0.7, 0), 5);
  });

  it('reports the hour the rule would first fire', () => {
    // run starts at hour 1, with N = 3 it has held for 3 h at the end of hour 3 → fires at hour 3
    assert.equal(firstTriggerHour(series, 0.7, 3), 3);
    assert.equal(firstTriggerHour(series, 0.7, 1), 1);
    assert.equal(firstTriggerHour(series, 0.7, 4), null);
  });

  it('marks each hour as firing, above the level but too brief, or below it', () => {
    assert.deepEqual(hourKinds(series, 0.7, 3), ['below', 'fires', 'fires', 'fires', 'below', 'above', 'above', 'below']);
    assert.deepEqual(hourKinds(series, 0.7, 4), ['below', 'above', 'above', 'above', 'below', 'above', 'above', 'below']);
    assert.deepEqual(hourKinds([], 0.7, 3), []);
  });

  it('marks exactly the hours it counts as triggered', () => {
    for (const duration of [0, 1, 2, 3, 6]) {
      const firing = hourKinds(series, 0.7, duration).filter((kind) => kind === 'fires').length;
      assert.equal(firing, triggeredHours(series, 0.7, duration), `duration ${duration}`);
    }
  });

  it('writes the rule as a sentence', () => {
    assert.equal(
      describeRule('North depot', 0.7, 3),
      'Notify dispatch when North depot stays at or above 0.70 for 3 h',
    );
    assert.equal(
      describeRule('Rail yard', 0.45, 1),
      'Notify dispatch when Rail yard stays at or above 0.45 for 1 h',
    );
  });
});
