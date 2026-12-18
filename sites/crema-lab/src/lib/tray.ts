/** Geometry of the turning tray. All lengths are design units; the page scales them with one factor. */

export const CUP_COUNT = 5;
export const STEP_DEGREES = 360 / CUP_COUNT;
const RAD = Math.PI / 180;

export interface TrayLayout {
  /** Distance from the ring centre to a cup centre. */
  readonly R: number;
  /** Diameter of the cup in front. */
  readonly big: number;
  /** Diameter of the cups at the sides. */
  readonly small: number;
}

export interface CupPose {
  readonly diff: number;
  readonly angle: number;
  /** Offset of the cup centre from the ring centre. */
  readonly dx: number;
  readonly dy: number;
  readonly scale: number;
  readonly rotation: number;
  readonly z: number;
  readonly opacity: number;
}

export interface FrameLayout {
  readonly width: number;
  readonly height: number;
  readonly layout: TrayLayout;
  /** Centre of the front cup, measured from the top of the frame. */
  readonly bowlY: number;
}

export interface PortraitFrame extends FrameLayout {
  readonly copyTop: number;
  readonly titleTop: number;
}

export const LANDSCAPE: FrameLayout = {
  width: 1440,
  height: 900,
  layout: { R: 430, big: 470, small: 292 },
  bowlY: 418,
};

const PORTRAIT_LAYOUT: TrayLayout = { R: 222, big: 262, small: 158 };
const PORTRAIT_WIDTH = 390;
const PORTRAIT_TOP = 82;
const PORTRAIT_BOTTOM_MARGIN = 70;
const PORTRAIT_COPY_GAP = 22;
const PORTRAIT_COPY_BLOCK = 138;
const PORTRAIT_TITLE_GAP = 20;
const PORTRAIT_TITLE_BLOCK = 50;
const PORTRAIT_STACK_SPREAD = 0.8;
const PORTRAIT_TITLE_OFFSET = 158;

/** Portrait frame: 390 units wide, `sh` units tall. */
export function portraitLayout(sh: number): PortraitFrame {
  const { big } = PORTRAIT_LAYOUT;
  const stackH = big + PORTRAIT_COPY_GAP + PORTRAIT_COPY_BLOCK + PORTRAIT_TITLE_GAP + PORTRAIT_TITLE_BLOCK;
  const avail = sh - PORTRAIT_BOTTOM_MARGIN - PORTRAIT_TOP;
  const bowlY = PORTRAIT_TOP + Math.max(0, (avail - stackH) * PORTRAIT_STACK_SPREAD) + big / 2;
  const copyTop = bowlY + big / 2 + PORTRAIT_COPY_GAP;
  return {
    width: PORTRAIT_WIDTH,
    height: sh,
    layout: PORTRAIT_LAYOUT,
    bowlY,
    copyTop,
    titleTop: copyTop + PORTRAIT_TITLE_OFFSET,
  };
}

export function wrapIndex(index: number, count: number): number {
  return ((index % count) + count) % count;
}

export function stepAngle(position: number): number {
  return position * STEP_DEGREES;
}

/** Signed distance in steps from the front of the tray to cup `index`, wrapped into [-2.5, 2.5). */
export function cupDiff(index: number, position: number): number {
  const raw = (((index - position) % CUP_COUNT) + CUP_COUNT) % CUP_COUNT;
  return raw >= CUP_COUNT / 2 ? raw - CUP_COUNT : raw;
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

export function cupPose(position: number, index: number, layout: TrayLayout): CupPose {
  const diff = cupDiff(index, position);
  const angle = 90 - diff * STEP_DEGREES;
  const ad = Math.abs(diff);
  const ratio = layout.small / layout.big;
  const scale = ad <= 1 ? 1 + (ratio - 1) * ad : ratio - (ad - 1) * 0.08;
  return {
    diff,
    angle,
    dx: layout.R * Math.cos(angle * RAD),
    dy: layout.R * Math.sin(angle * RAD),
    scale,
    rotation: (position - index) * STEP_DEGREES,
    z: 4 + Math.round(100 - 20 * ad),
    opacity: clamp01((2 - ad) / 0.5),
  };
}

const BEZIER = { x1: 0.42, y1: 0, x2: 0.58, y2: 1 };

function bezier(t: number, a: number, b: number): number {
  const u = 1 - t;
  return 3 * u * u * t * a + 3 * u * t * t * b + t * t * t;
}

function bezierSlope(t: number, a: number, b: number): number {
  const u = 1 - t;
  return 3 * u * u * a + 6 * u * t * (b - a) + 3 * t * t * (1 - b);
}

/** cubic-bezier(.42, 0, .58, 1): Newton on x, then y. */
export function easeInOut(x: number): number {
  const target = clamp01(x);
  let t = target;
  for (let i = 0; i < 8; i += 1) {
    const error = bezier(t, BEZIER.x1, BEZIER.x2) - target;
    const slope = bezierSlope(t, BEZIER.x1, BEZIER.x2);
    if (Math.abs(error) < 1e-7 || Math.abs(slope) < 1e-6) break;
    t = clamp01(t - error / slope);
  }
  return bezier(t, BEZIER.y1, BEZIER.y2);
}
