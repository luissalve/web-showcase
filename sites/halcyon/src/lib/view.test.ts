import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { WORLD_ASPECT } from './field.ts';
import { FULL_WORLD, boundsFor, clampToBounds, fromWorld, heroBounds, probeBounds, showsWholeWorld, toWorld } from './view.ts';
import type { Bounds } from './view.ts';

const STORM = { fx: 0.78, fy: 0.42 };

function close(actual: number, expected: number): void {
  assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} is not ${expected}`);
}

/** Width over height of a window, measured in world heights: equal to the canvas aspect when nothing is stretched. */
function shape(bounds: Bounds): number {
  return ((bounds.fx1 - bounds.fx0) * WORLD_ASPECT) / (bounds.fy1 - bounds.fy0);
}

describe('view', () => {
  it('shows the whole world on wide hero canvases', () => {
    assert.deepEqual(heroBounds(1.6), FULL_WORLD);
    assert.deepEqual(heroBounds(1.2), FULL_WORLD);
  });

  it('says a hero shows the whole world exactly when its window is the whole world', () => {
    // A tablet held upright, a square window, just under and on the line, a laptop, an ultrawide.
    for (const aspect of [1024 / 1366, 1, 1.19, 1.2, 1.6, 2.4]) {
      assert.equal(showsWholeWorld(aspect), heroBounds(aspect) === FULL_WORLD, `aspect ${aspect}`);
    }
    assert.equal(showsWholeWorld(1024 / 1366), false);
    assert.equal(showsWholeWorld(1.19), false);
    assert.equal(showsWholeWorld(1.2), true);
  });

  it('shows an unstretched window with the storm in the upper right on tall hero canvases', () => {
    const aspect = 390 / 844;
    const bounds = heroBounds(aspect);
    close(shape(bounds), aspect);
    assert.ok(bounds.fx0 < STORM.fx && STORM.fx < bounds.fx1, 'storm inside, across');
    assert.ok(bounds.fy0 < STORM.fy && STORM.fy < bounds.fy1, 'storm inside, down');
    assert.ok(STORM.fx > (bounds.fx0 + bounds.fx1) / 2, 'storm right of centre');
    assert.ok(STORM.fy < (bounds.fy0 + bounds.fy1) / 2, 'storm above centre');
  });

  it('centres a window of the asked height without stretching it', () => {
    for (const aspect of [0.5, 1, 2.4]) {
      const bounds = boundsFor(aspect, 0.4, 0.6, 0.5);
      close(shape(bounds), aspect);
      close((bounds.fx0 + bounds.fx1) / 2, 0.4);
      close((bounds.fy0 + bounds.fy1) / 2, 0.6);
      close(bounds.fy1 - bounds.fy0, 0.5);
    }
  });

  it('round-trips between pixels and world positions', () => {
    const bounds = heroBounds(0.6);
    const world = toWorld(bounds, 120, 480, 390, 650);
    const pixel = fromWorld(bounds, world.fx, world.fy, 390, 650);
    close(pixel.x, 120);
    close(pixel.y, 480);
    assert.deepEqual(toWorld(FULL_WORLD, 0, 0, 800, 500), { fx: 0, fy: 0 });
    assert.deepEqual(fromWorld(FULL_WORLD, 1, 1, 800, 500), { x: 800, y: 500 });
  });

  it('gives the probe the full world width on wide strips and a storm window on square canvases', () => {
    const wide = probeBounds(2.4);
    close(wide.fx0, 0);
    close(wide.fx1, 1);
    close(shape(wide), 2.4);

    const square = probeBounds(1);
    close(square.fy1 - square.fy0, 0.8);
    close(shape(square), 1);
    assert.ok(square.fx0 < STORM.fx && STORM.fx < square.fx1);
  });

  it('clamps a position to the window edges', () => {
    const bounds: Bounds = { fx0: 0.2, fx1: 0.8, fy0: 0.1, fy1: 0.9 };
    assert.deepEqual(clampToBounds(bounds, 0, 1), { fx: 0.2, fy: 0.9 });
    assert.deepEqual(clampToBounds(bounds, 0.5, 0.5), { fx: 0.5, fy: 0.5 });
    assert.deepEqual(clampToBounds(bounds, 2, -3), { fx: 0.8, fy: 0.1 });
  });
});
