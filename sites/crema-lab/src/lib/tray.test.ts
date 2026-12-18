import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  LANDSCAPE,
  cupPose,
  cupDiff,
  easeInOut,
  portraitLayout,
  stepAngle,
  wrapIndex,
} from './tray.ts';

const near = (actual: number, expected: number, eps = 1e-6) =>
  assert.ok(Math.abs(actual - expected) < eps, `${actual} is not within ${eps} of ${expected}`);

describe('cupDiff', () => {
  it('wraps into the range -2.5..2.5', () => {
    assert.equal(cupDiff(0, 0), 0);
    assert.equal(cupDiff(1, 0), 1);
    assert.equal(cupDiff(4, 0), -1);
    assert.equal(cupDiff(3, 0), -2);
    assert.equal(cupDiff(2, 0), 2);
    assert.equal(cupDiff(0, 4), 1);
    near(cupDiff(0, 4.25), 0.75);
    near(cupDiff(1, 3.6), 2.4);
  });

  it('handles negative and large positions', () => {
    assert.equal(cupDiff(0, -1), 1);
    assert.equal(cupDiff(0, 11), -1);
  });
});

describe('cupPose (landscape)', () => {
  const { layout } = LANDSCAPE;

  it('puts the front cup at the bottom of the ring at full size', () => {
    const pose = cupPose(0, 0, layout);
    near(pose.angle, 90);
    near(pose.dx, 0);
    near(pose.dy, layout.R);
    near(pose.scale, 1);
    near(pose.rotation, 0);
    assert.equal(pose.opacity, 1);
    assert.equal(pose.z, 104);
  });

  it('puts the next cup at the upper right, small', () => {
    const pose = cupPose(0, 1, layout);
    near(pose.angle, 18);
    near(pose.dx, layout.R * Math.cos((18 * Math.PI) / 180));
    near(pose.dy, layout.R * Math.sin((18 * Math.PI) / 180));
    assert.ok(pose.dx > 0 && pose.dy < layout.R);
    near(pose.scale, layout.small / layout.big);
    near(pose.rotation, -72);
    assert.equal(pose.z, 84);
  });

  it('puts the previous cup at the upper left', () => {
    const pose = cupPose(0, 4, layout);
    near(pose.angle, 162);
    assert.ok(pose.dx < 0);
  });

  it('hides the two back cups', () => {
    assert.equal(cupPose(0, 2, layout).opacity, 0);
    assert.equal(cupPose(0, 3, layout).opacity, 0);
    near(cupPose(0, 2, layout).scale, layout.small / layout.big - 0.08);
  });

  it('fades a back cup in only past 1.5 steps from the front', () => {
    near(cupPose(0.25, 2, layout).opacity, 0.5);
    near(cupPose(0.5, 2, layout).opacity, 1);
    near(cupPose(0.75, 2, layout).opacity, 1);
  });

  it('interpolates scale between the front and the side during a turn', () => {
    const mid = cupPose(0.5, 0, layout);
    const ratio = layout.small / layout.big;
    near(mid.scale, 1 + (ratio - 1) * 0.5);
  });

  it('turns cups with the tray', () => {
    near(cupPose(1, 3, layout).rotation, -144);
    near(cupPose(2.5, 0, layout).rotation, 180);
  });

  it('is continuous over a whole turn', () => {
    let prev = cupPose(0, 0, layout);
    for (let p = 0.02; p <= 1.0001; p += 0.02) {
      const next = cupPose(p, 0, layout);
      assert.ok(Math.abs(next.dx - prev.dx) < 40 && Math.abs(next.dy - prev.dy) < 40);
      prev = next;
    }
  });
});

describe('portrait layout', () => {
  it('uses the compact constants', () => {
    const layout = portraitLayout(760);
    assert.equal(layout.layout.R, 222);
    assert.equal(layout.layout.big, 262);
    assert.equal(layout.layout.small, 158);
    assert.equal(layout.width, 390);
  });

  it('stacks cup, copy and title from the top', () => {
    const layout = portraitLayout(760);
    const stackH = 262 + 22 + 138 + 20 + 50;
    const avail = 760 - 70 - 82;
    const bowlY = 82 + Math.max(0, (avail - stackH) * 0.8) + 131;
    near(layout.bowlY, bowlY);
    near(layout.copyTop, bowlY + 131 + 22);
    near(layout.titleTop, layout.copyTop + 158);
  });

  it('never lets the cup float above the top margin on short screens', () => {
    const layout = portraitLayout(500);
    near(layout.bowlY, 82 + 131);
  });
});

describe('timing helpers', () => {
  it('eases from 0 to 1', () => {
    near(easeInOut(0), 0);
    near(easeInOut(1), 1);
    near(easeInOut(0.5), 0.5, 1e-4);
    assert.ok(easeInOut(0.25) < 0.25);
    assert.ok(easeInOut(0.75) > 0.75);
  });

  it('wraps indices and angles', () => {
    assert.equal(wrapIndex(-1, 5), 4);
    assert.equal(wrapIndex(5, 5), 0);
    assert.equal(wrapIndex(12, 5), 2);
    assert.equal(stepAngle(2.5), 180);
  });
});
