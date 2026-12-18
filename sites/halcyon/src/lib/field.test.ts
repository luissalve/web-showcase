import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ACT_MIN, LOW_MAX, PERIOD, fieldAt, makeSampler, rawField, statusOf } from './field.ts';

// Deterministic pseudo-random numbers so a failure can be reproduced.
function lcg(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

describe('field', () => {
  it('is periodic in t with period 12.5 s for many random points', () => {
    const random = lcg(7);
    for (let i = 0; i < 400; i += 1) {
      const fx = random();
      const fy = random();
      const t = random() * 40;
      const a = rawField(fx, fy, t);
      const b = rawField(fx, fy, t + PERIOD);
      const c = rawField(fx, fy, t + 3 * PERIOD);
      assert.ok(Math.abs(a - b) < 1e-9, `raw differs at (${fx}, ${fy}, ${t})`);
      assert.ok(Math.abs(a - c) < 1e-9);
    }
  });

  it('is clamped to 0..1 even far outside the unit square', () => {
    const random = lcg(11);
    for (let i = 0; i < 2000; i += 1) {
      const value = fieldAt(random() * 4 - 1.5, random() * 4 - 1.5, random() * 30);
      assert.ok(value >= 0 && value <= 1, `value ${value} escaped 0..1`);
    }
  });

  it('actually moves: the field changes within a period', () => {
    const early = fieldAt(0.78, 0.42, 0);
    const later = fieldAt(0.78, 0.42, PERIOD / 2);
    assert.notEqual(early, later);
  });

  it('the sampler agrees with the direct evaluation', () => {
    const random = lcg(3);
    for (let i = 0; i < 200; i += 1) {
      const t = random() * 30;
      const sample = makeSampler(t);
      const fx = random();
      const fy = random();
      assert.ok(Math.abs(sample(fx, fy) - fieldAt(fx, fy, t)) < 1e-9);
    }
  });

  it('classifies thresholds including the exact boundaries', () => {
    assert.equal(statusOf(0), 'LOW');
    assert.equal(statusOf(0.4499999), 'LOW');
    assert.equal(statusOf(LOW_MAX), 'WATCH');
    assert.equal(statusOf(0.6999999), 'WATCH');
    assert.equal(statusOf(ACT_MIN), 'ACT');
    assert.equal(statusOf(1), 'ACT');
    assert.equal(LOW_MAX, 0.45);
    assert.equal(ACT_MIN, 0.7);
  });
});
