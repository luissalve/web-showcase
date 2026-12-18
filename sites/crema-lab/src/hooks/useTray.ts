import { useCallback, useEffect, useRef } from 'react';
import type { MutableRefObject } from 'react';
import { mixHex } from '../lib/colour.ts';
import { DRINKS } from '../lib/drinks.ts';
import { CUP_COUNT, cupPose, easeInOut, stepAngle, wrapIndex } from '../lib/tray.ts';
import type { FrameLayout } from '../lib/tray.ts';
import { RING_IMAGE_SCALE } from '../components/hero/RingSvg.tsx';

const HOLD_MS = 1400;
const FIRST_HOLD_MS = 3200;
const TURN_MS = 500;
const REDUCED_HOLD_MS = 3000;
const REDUCED_TURN_MS = 1;
const FRAME_GAP_MS = 250;
const NAME_SHIFT = 16;
const SHADOW_SCALE = 1.12;
const SHADOW_DROP = 0.05;
/** The ring is drawn so that its cups sit at this share of its outer radius. */
export const RING_FIT = 0.8827;

export interface TrayElements {
  readonly cups: MutableRefObject<(HTMLElement | null)[]>;
  readonly shadows: MutableRefObject<(HTMLElement | null)[]>;
  readonly ring: MutableRefObject<HTMLElement | null>;
  readonly name: MutableRefObject<HTMLElement | null>;
  readonly steam: MutableRefObject<HTMLElement | null>;
}

interface Options {
  readonly frame: FrameLayout;
  readonly unit: number;
  readonly active: boolean;
  readonly reduced: boolean;
  /** When false the tray only turns on request. */
  readonly auto: boolean;
  readonly ready: boolean;
  readonly elements: TrayElements;
  readonly onFront: (index: number) => void;
}

interface Clock {
  position: number;
  from: number;
  to: number;
  turning: boolean;
  /** A turn asked for while another one runs; the last request wins. */
  pending: 0 | 1 | -1;
  start: number;
  holdUntil: number;
  shown: number;
  /** Last position written to the DOM; NaN until the first write. */
  applied: number;
}

export interface TrayControls {
  readonly turn: (direction: 1 | -1) => void;
  readonly stretchHold: (ms: number) => void;
}

/** One rAF loop writes every transform and the two colour variables; React hears only about the front cup. */
export function useTray({ frame, unit, active, reduced, auto, ready, elements, onFront }: Options): TrayControls {
  const clock = useRef<Clock>({ position: 0, from: 0, to: 0, turning: false, pending: 0, start: 0, holdUntil: 0, shown: 0, applied: Number.NaN });
  const live = useRef({ frame, unit, active, reduced, auto, onFront });
  live.current = { frame, unit, active, reduced, auto, onFront };
  const runner = useRef<() => void>(() => undefined);

  const apply = useCallback(
    (p: number) => {
      const { frame: f, unit: u } = live.current;
      const { R, big } = f.layout;
      const cx = f.width / 2;
      const cy = f.bowlY - R;
      const shadowSize = big * SHADOW_SCALE;
      for (let i = 0; i < CUP_COUNT; i += 1) {
        const pose = cupPose(p, i, f.layout);
        const cup = elements.cups.current[i];
        const shadow = elements.shadows.current[i];
        if (cup) {
          cup.style.transform = `translate(${(cx + pose.dx - big / 2) * u}px,${(cy + pose.dy - big / 2) * u}px) scale(${pose.scale}) rotate(${pose.rotation}deg)`;
          cup.style.opacity = String(pose.opacity);
          cup.style.zIndex = String(pose.z);
          cup.style.visibility = pose.opacity === 0 ? 'hidden' : 'visible';
        }
        if (shadow) {
          const lift = big * SHADOW_DROP * pose.scale;
          shadow.style.transform = `translate(${(cx + pose.dx - shadowSize / 2) * u}px,${(cy + pose.dy - shadowSize / 2 + lift) * u}px) scale(${pose.scale})`;
          shadow.style.opacity = String(pose.opacity);
          shadow.style.zIndex = String(pose.z - 1);
        }
      }
      const ring = elements.ring.current;
      if (ring) {
        const d = ((2 * R) / RING_FIT) * RING_IMAGE_SCALE;
        ring.style.transform = `translate(${(cx - d / 2) * u}px,${(cy - d / 2) * u}px) rotate(${stepAngle(p)}deg)`;
      }

      const base = Math.floor(p);
      const t = p - base;
      const a = DRINKS[wrapIndex(base, CUP_COUNT)];
      const b = DRINKS[wrapIndex(base + 1, CUP_COUNT)];
      const root = document.documentElement;
      root.style.setProperty('--bg', mixHex(a.bg, b.bg, t));
      root.style.setProperty('--ink', mixHex(a.ink, b.ink, t));

      const name = elements.name.current;
      const nameIndex = wrapIndex(t < 0.5 ? base : base + 1, CUP_COUNT);
      if (name) {
        const fading = t < 0.5 ? 1 - 2 * t : 2 * t - 1;
        const shift = t < 0.5 ? -NAME_SHIFT * t : NAME_SHIFT * (1 - t);
        name.style.opacity = String(Math.max(0, fading));
        name.style.transform = `translateY(${shift * u}px)`;
      }
      const steam = elements.steam.current;
      if (steam) steam.style.opacity = String((1 - Math.sin(Math.PI * t)) ** 3);
      if (nameIndex !== clock.current.shown) {
        clock.current.shown = nameIndex;
        live.current.onFront(nameIndex);
      }
    },
    [elements],
  );

  const begin = useCallback((direction: 1 | -1, now: number) => {
    const c = clock.current;
    c.from = c.position;
    c.to = c.position + direction;
    c.start = now;
    c.turning = true;
    runner.current();
  }, []);

  useEffect(() => {
    if (!ready) return undefined;
    let raf = 0;
    let last = 0;
    const tick = (now: number) => {
      const c = clock.current;
      const { active: isActive, reduced: isReduced } = live.current;
      const resumed = last === 0;
      const dt = resumed ? 0 : now - last;
      last = now;
      if (resumed && c.holdUntil !== 0 && !c.turning) c.holdUntil = now + (isReduced ? REDUCED_HOLD_MS : HOLD_MS);
      if (dt > FRAME_GAP_MS) {
        c.holdUntil += dt;
        if (c.turning) c.start += dt;
      }
      if (c.holdUntil === 0) c.holdUntil = now + FIRST_HOLD_MS;
      const turnMs = isReduced ? REDUCED_TURN_MS : TURN_MS;
      if (!c.turning) {
        if (!isActive) c.holdUntil += dt;
        else if (live.current.auto && now >= c.holdUntil) begin(1, now);
      }
      if (c.turning) {
        const progress = Math.min(1, (now - c.start) / turnMs);
        apply(c.from + (c.to - c.from) * easeInOut(progress));
        if (progress >= 1) {
          c.position = c.to;
          c.turning = false;
          c.holdUntil = now + (isReduced ? REDUCED_HOLD_MS : HOLD_MS);
          apply(c.position);
          c.applied = c.position;
          if (c.pending !== 0) {
            const next = c.pending;
            c.pending = 0;
            begin(next, now);
          }
        }
      } else if (c.applied !== c.position) {
        apply(c.position);
        c.applied = c.position;
      }
      if ((live.current.active && live.current.auto) || c.turning) raf = requestAnimationFrame(tick);
      else {
        raf = 0;
        last = 0;
      }
    };
    runner.current = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    runner.current();
    return () => {
      cancelAnimationFrame(raf);
      raf = 0;
      runner.current = () => undefined;
    };
  }, [ready, apply, begin]);

  useEffect(() => {
    if (active && auto) runner.current();
  }, [active, auto]);

  useEffect(() => {
    if (clock.current.turning) return;
    apply(clock.current.position);
    clock.current.applied = clock.current.position;
  }, [frame, unit, ready, apply]);

  const turn = useCallback(
    (direction: 1 | -1) => {
      if (clock.current.turning) {
        clock.current.pending = direction;
        return;
      }
      begin(direction, performance.now());
    },
    [begin],
  );

  const stretchHold = useCallback((ms: number) => {
    if (!clock.current.turning) clock.current.holdUntil += ms;
  }, []);

  return { turn, stretchHold };
}
