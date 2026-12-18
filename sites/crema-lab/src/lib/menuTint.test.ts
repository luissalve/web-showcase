import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { NO_TINT, menuTint } from './menuTint.ts';
import type { MenuTint, MenuTintEvent } from './menuTint.ts';

function run(events: readonly MenuTintEvent[], from: MenuTint = NO_TINT): MenuTint {
  return events.reduce(menuTint, from);
}

describe('menuTint', () => {
  it('starts with no row tinted', () => {
    assert.equal(NO_TINT.active, null);
    assert.equal(NO_TINT.centred, null);
  });

  it('tints the row that reaches the middle of the screen', () => {
    const state = run([{ type: 'centre', id: 'matcha' }]);
    assert.equal(state.active, 'matcha');
    assert.equal(state.centred, 'matcha');
  });

  it('lets a pointed row take over from the middle one', () => {
    const state = run([
      { type: 'centre', id: 'matcha' },
      { type: 'point', id: 'cocoa' },
    ]);
    assert.equal(state.active, 'cocoa');
    assert.equal(state.centred, 'matcha');
  });

  it('gives the tint back to the middle row when the pointer or the focus leaves', () => {
    const state = run([
      { type: 'centre', id: 'matcha' },
      { type: 'point', id: 'cocoa' },
      { type: 'release' },
    ]);
    assert.equal(state.active, 'matcha');
  });

  it('keeps the middle row tinted through a release, as when a touch ends on it', () => {
    const centred = run([{ type: 'centre', id: 'matcha' }]);
    const released = menuTint(centred, { type: 'release' });
    assert.equal(released.active, 'matcha');
    assert.equal(released, centred, 'nothing changed, so the same state comes back');
  });

  it('drops the tint on release when no row is in the middle', () => {
    const state = run([{ type: 'point', id: 'cocoa' }, { type: 'release' }]);
    assert.equal(state.active, null);
  });

  it('clears the tint when the tinted row leaves the middle and nothing replaced it', () => {
    const state = run([
      { type: 'centre', id: 'matcha' },
      { type: 'uncentre', id: 'matcha' },
    ]);
    assert.equal(state.active, null);
    assert.equal(state.centred, null);
  });

  it('keeps a pointed row when another row leaves the middle', () => {
    const state = run([
      { type: 'centre', id: 'matcha' },
      { type: 'point', id: 'cocoa' },
      { type: 'uncentre', id: 'matcha' },
    ]);
    assert.equal(state.active, 'cocoa');
    assert.equal(state.centred, null);
  });

  it('ignores a row leaving the middle after another has taken its place', () => {
    const entered = run([
      { type: 'centre', id: 'matcha' },
      { type: 'centre', id: 'cocoa' },
    ]);
    const after = menuTint(entered, { type: 'uncentre', id: 'matcha' });
    assert.equal(after, entered);
    assert.equal(after.active, 'cocoa');
    assert.equal(after.centred, 'cocoa');
  });

  it('turns a cup once each time its row takes the tint, and not while it keeps it', () => {
    const state = run([
      { type: 'centre', id: 'matcha' },
      { type: 'centre', id: 'matcha' },
      { type: 'point', id: 'matcha' },
      { type: 'point', id: 'cocoa' },
      { type: 'release' },
    ]);
    assert.deepEqual(state.turns, { matcha: 2, cocoa: 1 });
  });

  it('forgets the tinted and the middle row on reset, and keeps the turns so no cup spins back', () => {
    const state = run([
      { type: 'centre', id: 'matcha' },
      { type: 'point', id: 'cocoa' },
      { type: 'reset' },
    ]);
    assert.equal(state.active, null);
    assert.equal(state.centred, null);
    assert.deepEqual(state.turns, { matcha: 1, cocoa: 1 });
    assert.equal(menuTint(state, { type: 'release' }), state);
  });

  it('never changes the state it was given', () => {
    const before = run([{ type: 'centre', id: 'matcha' }]);
    const snapshot = structuredClone(before);
    menuTint(before, { type: 'point', id: 'cocoa' });
    menuTint(before, { type: 'reset' });
    assert.deepEqual(before, snapshot);
  });
});
