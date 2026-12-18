import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { contourSegments } from './contours.ts';

type Segment = readonly [number, number, number, number];

function toSegments(flat: readonly number[]): Segment[] {
  const out: Segment[] = [];
  for (let i = 0; i < flat.length; i += 4) out.push([flat[i], flat[i + 1], flat[i + 2], flat[i + 3]]);
  return out;
}

// Order of the endpoints and of the segments does not matter for these checks.
function canonical(segments: readonly Segment[]): string[] {
  return segments
    .map(([x1, y1, x2, y2]) => {
      const a = `${x1.toFixed(3)},${y1.toFixed(3)}`;
      const b = `${x2.toFixed(3)},${y2.toFixed(3)}`;
      return a < b ? `${a}|${b}` : `${b}|${a}`;
    })
    .sort();
}

describe('contourSegments', () => {
  it('returns nothing when the level is outside the data', () => {
    const grid = new Float32Array([0.2, 0.3, 0.4, 0.5]);
    assert.equal(contourSegments(grid, 2, 2, 0.9).length, 0);
    assert.equal(contourSegments(grid, 2, 2, 0.1).length, 0);
  });

  it('interpolates linearly along the edges for a single corner', () => {
    // Only the top-left corner is above the level.
    const grid = new Float32Array([1, 0, 0, 0]);
    const found = canonical(toSegments(contourSegments(grid, 2, 2, 0.25)));
    // top edge: t = (0.25 - 1) / (0 - 1) = 0.75 ; left edge: same.
    assert.deepEqual(found, canonical([[0.75, 0, 0, 0.75]]));
  });

  it('joins opposite edges for a half-split cell', () => {
    const grid = new Float32Array([1, 0, 1, 0]); // left column high, right column low
    const found = canonical(toSegments(contourSegments(grid, 2, 2, 0.5)));
    assert.deepEqual(found, canonical([[0.5, 0, 0.5, 1]]));
  });

  it('resolves the first saddle with the centre value (centre above the level)', () => {
    const grid = new Float32Array([1, 0, 0, 1]); // top-left and bottom-right high
    const found = canonical(toSegments(contourSegments(grid, 2, 2, 0.4)));
    assert.deepEqual(found, canonical([
      [0.6, 0, 1, 0.4],
      [0, 0.6, 0.4, 1],
    ]));
  });

  it('resolves the first saddle with the centre value (centre below the level)', () => {
    const grid = new Float32Array([1, 0, 0, 1]);
    const found = canonical(toSegments(contourSegments(grid, 2, 2, 0.6)));
    assert.deepEqual(found, canonical([
      [0.4, 0, 0, 0.4],
      [1, 0.6, 0.6, 1],
    ]));
  });

  it('resolves the second saddle both ways', () => {
    const grid = new Float32Array([0, 1, 1, 0]); // top-right and bottom-left high
    const above = canonical(toSegments(contourSegments(grid, 2, 2, 0.4)));
    assert.deepEqual(above, canonical([
      [0.4, 0, 0, 0.4],
      [1, 0.6, 0.6, 1],
    ]));
    const below = canonical(toSegments(contourSegments(grid, 2, 2, 0.6)));
    assert.deepEqual(below, canonical([
      [0.6, 0, 1, 0.4],
      [0, 0.6, 0.4, 1],
    ]));
  });

  it('produces a closed ring around a peak', () => {
    const cols = 5;
    const rows = 5;
    const grid = new Float32Array(cols * rows);
    for (let j = 0; j < rows; j += 1) {
      for (let i = 0; i < cols; i += 1) grid[j * cols + i] = 1 - Math.hypot(i - 2, j - 2) / 3;
    }
    const segments = toSegments(contourSegments(grid, cols, rows, 0.5));
    assert.ok(segments.length >= 8);
    // Every endpoint appears exactly twice in a closed loop.
    const counts = new Map<string, number>();
    for (const [x1, y1, x2, y2] of segments) {
      for (const key of [`${x1.toFixed(4)},${y1.toFixed(4)}`, `${x2.toFixed(4)},${y2.toFixed(4)}`]) {
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
    }
    for (const count of counts.values()) assert.equal(count, 2);
  });

  it('reuses the output array it is given', () => {
    const out: number[] = [9, 9, 9, 9];
    const grid = new Float32Array([1, 0, 1, 0]);
    const result = contourSegments(grid, 2, 2, 0.5, out);
    assert.equal(result, out);
    assert.equal(out.length, 4);
  });
});
