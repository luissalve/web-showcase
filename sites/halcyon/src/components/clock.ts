import { useSyncExternalStore } from 'react';

// One clock for the whole page. Every canvas and read-out is a function of this time, so they always agree.

/** Time shown when motion is reduced: a still frame with the storm core in place, so the calm page keeps its centrepiece. */
export const REDUCED_T = 9.4;
/** The animated page opens a little before the storm peaks, so the first screen shows the hot core. */
const START_T = 9.4;
const TICK_MS = 125;
const QUERY = '(prefers-reduced-motion: reduce)';

const origin = performance.now();
const media = window.matchMedia(QUERY);
let reduced = media.matches;
let snapshot = reduced ? REDUCED_T : START_T;
let timer: number | undefined;
const listeners = new Set<() => void>();

export function isReducedMotion(): boolean {
  return reduced;
}

/** Field time in seconds, read directly (used by canvas loops). */
export function fieldNow(): number {
  return reduced ? REDUCED_T : START_T + (performance.now() - origin) / 1000;
}

function tick(): void {
  snapshot = fieldNow();
  listeners.forEach((listener) => listener());
}

function stopTimer(): void {
  if (timer !== undefined) window.clearInterval(timer);
  timer = undefined;
}

function startTimer(): void {
  if (timer === undefined && !reduced && listeners.size > 0) timer = window.setInterval(tick, TICK_MS);
}

media.addEventListener('change', () => {
  reduced = media.matches;
  stopTimer();
  tick();
  startTimer();
});

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  // A reader that was frozen off screen resumes on the current time instead of showing a stale one until the next tick.
  snapshot = fieldNow();
  startTimer();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) stopTimer();
  };
}

const subscribeNothing = (): (() => void) => () => undefined;
const getSnapshot = (): number => snapshot;

/** The shared field time, refreshed about eight times a second. Pass `active = false` to freeze an off-screen reader. */
export function useFieldTime(active = true): number {
  return useSyncExternalStore(active ? subscribe : subscribeNothing, getSnapshot, getSnapshot);
}

/** A clock face for the invented operations day: one period is 48 hours starting at 06:00. */
export function clockFace(t: number): string {
  const hours = (6 + (t / 12.5) * 48) % 24;
  const h = Math.floor(hours);
  const m = Math.floor((hours - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (listener) => {
      media.addEventListener('change', listener);
      return () => media.removeEventListener('change', listener);
    },
    () => media.matches,
    () => false,
  );
}
