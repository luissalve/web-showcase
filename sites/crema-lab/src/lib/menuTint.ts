/**
 * Which menu row lends its colour to the section. Two signals compete: the row in the middle of the screen, which is
 * all a touch screen has, and the row the visitor points at, focuses or taps. The latest one wins, and when the
 * pointer or the focus leaves, the colour goes back to the middle row instead of switching off.
 */
export interface MenuTint {
  /** The row whose colour the section wears. */
  readonly active: string | null;
  /** The row inside the middle band of the screen. */
  readonly centred: string | null;
  /** How many times each row has taken the colour; its cup makes one turn each time. */
  readonly turns: Readonly<Record<string, number>>;
}

export type MenuTintEvent =
  | { readonly type: 'point'; readonly id: string }
  | { readonly type: 'centre'; readonly id: string }
  | { readonly type: 'uncentre'; readonly id: string }
  | { readonly type: 'release' }
  | { readonly type: 'reset' };

export const NO_TINT: MenuTint = { active: null, centred: null, turns: {} };

/** The next state, or the same object when nothing changes, so the section does not render again for nothing. */
function settle(state: MenuTint, active: string | null, centred: string | null): MenuTint {
  if (active === state.active && centred === state.centred) return state;
  const taken = active !== null && active !== state.active;
  const turns = taken ? { ...state.turns, [active]: (state.turns[active] ?? 0) + 1 } : state.turns;
  return { active, centred, turns };
}

export function menuTint(state: MenuTint, event: MenuTintEvent): MenuTint {
  switch (event.type) {
    case 'point':
      return settle(state, event.id, state.centred);
    case 'centre':
      return settle(state, event.id, event.id);
    case 'uncentre':
      // A row that leaves after another took the middle is old news.
      if (state.centred !== event.id) return state;
      return settle(state, state.active === event.id ? null : state.active, null);
    case 'release':
      return settle(state, state.centred, state.centred);
    case 'reset':
      return settle(state, null, null);
  }
}
