import { WORLD_ASPECT } from './field.ts';

/** A window onto the world, in world fractions. */
export interface Bounds {
  readonly fx0: number;
  readonly fx1: number;
  readonly fy0: number;
  readonly fy1: number;
}

export const FULL_WORLD: Bounds = { fx0: 0, fx1: 1, fy0: 0, fy1: 1 };

/** The window of `spanY` world heights centred on (cx, cy) that fills a canvas of this aspect without stretching. */
export function boundsFor(aspect: number, cx: number, cy: number, spanY: number): Bounds {
  const spanX = (spanY * aspect) / WORLD_ASPECT;
  return { fx0: cx - spanX / 2, fx1: cx + spanX / 2, fy0: cy - spanY / 2, fy1: cy + spanY / 2 };
}

const WHOLE_WORLD_FROM = 1.2;

const STORM = { fx: 0.78, fy: 0.42 };
const PORTRAIT_SPAN_Y = 0.74;

/**
 * True when a hero of this aspect shows the whole world. Anything laid over the hero at whole-world positions (the
 * site dots, the radar sweep) belongs there only while this holds.
 */
export function showsWholeWorld(aspect: number): boolean {
  return aspect >= WHOLE_WORLD_FROM;
}

/**
 * Wide canvases show the whole world. Tall ones show a window on the storm so contours keep their shape, placed so the
 * storm core sits in the upper right, beside the headline rather than under the buttons.
 */
export function heroBounds(aspect: number): Bounds {
  if (showsWholeWorld(aspect)) return FULL_WORLD;
  const spanX = (PORTRAIT_SPAN_Y * aspect) / WORLD_ASPECT;
  return boundsFor(aspect, STORM.fx - 0.22 * spanX, STORM.fy + 0.3 * PORTRAIT_SPAN_Y, PORTRAIT_SPAN_Y);
}

export function toWorld(bounds: Bounds, px: number, py: number, width: number, height: number): { fx: number; fy: number } {
  return {
    fx: bounds.fx0 + (px / width) * (bounds.fx1 - bounds.fx0),
    fy: bounds.fy0 + (py / height) * (bounds.fy1 - bounds.fy0),
  };
}

export function fromWorld(bounds: Bounds, fx: number, fy: number, width: number, height: number): { x: number; y: number } {
  return {
    x: ((fx - bounds.fx0) / (bounds.fx1 - bounds.fx0)) * width,
    y: ((fy - bounds.fy0) / (bounds.fy1 - bounds.fy0)) * height,
  };
}

/** The probe shows the whole world width on wide strips, and a window on the storm on square or tall canvases. */
export function probeBounds(aspect: number): Bounds {
  const spanY = WORLD_ASPECT / aspect;
  if (spanY <= 0.9) return boundsFor(aspect, 0.5, 0.46, spanY);
  return boundsFor(aspect, 0.74, 0.44, 0.8);
}

export function clampToBounds(bounds: Bounds, fx: number, fy: number): { fx: number; fy: number } {
  return {
    fx: Math.min(bounds.fx1, Math.max(bounds.fx0, fx)),
    fy: Math.min(bounds.fy1, Math.max(bounds.fy0, fy)),
  };
}
