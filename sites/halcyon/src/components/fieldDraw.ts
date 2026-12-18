import { contourSegments } from '../lib/contours.ts';
import { ACT_MIN, LOW_MAX, PERIOD, makeSampler } from '../lib/field.ts';
import { fromWorld, showsWholeWorld } from '../lib/view.ts';
import type { Bounds } from '../lib/view.ts';
import { WATCHED_SITE } from '../lib/sites.ts';

export type FieldKind = 'hero' | 'band' | 'probe';

export interface Renderer {
  resize: (width: number, height: number, dpr: number, bounds: Bounds) => void;
  draw: (t: number) => void;
}

const MAX_DPR = 2;
const HERO_LEVELS = 17;
const BAND_LEVELS = 11;
const BAND_ALPHA = 1.2;
const HOT_LEVELS = 3;
const GLOW_COLOR = 'rgba(255, 106, 61, 0.9)';
const GLOW_BLUR = 10;
const TURNS_PER_PERIOD = 2;
const TRAIL = 0.14;
const SWEEP_STOPS = 10;
const SWEEP_RINGS = [0.5, 1] as const;
const SWEEP_RING_COLOR = 'rgba(234, 240, 250, 0.08)';
/** Below this width the hero is tighter, so the sweep is drawn smaller. */
const SWEEP_SMALL_BELOW = 1300;
const PROBE_LEVELS = [0.15, 0.3, 0.55, 0.85] as const;
const PROBE_LINE_COLOR = 'rgba(150, 214, 230, 0.3)';
const PROBE_THRESHOLDS: ReadonlyArray<readonly [level: number, color: string, lineWidth: number]> = [
  [LOW_MAX, 'rgba(255, 181, 71, 0.85)', 1.3],
  [ACT_MIN, 'rgba(255, 106, 61, 0.95)', 1.7],
];
const TWO_PI = Math.PI * 2;

function lerp(a: number, b: number, k: number): number {
  return a + (b - a) * k;
}

interface LineStyle {
  readonly color: string;
  readonly width: number;
  readonly glow: boolean;
}

/** Contour colours: teal rising through ice blue, with the top three levels burning orange. */
function lineStyle(index: number, levels: number, alphaScale: number): LineStyle {
  const r = index / (levels - 1);
  const firstHot = levels - HOT_LEVELS;
  if (index >= firstHot) {
    const k = (index - firstHot) / (HOT_LEVELS - 1);
    const g = Math.round(lerp(181, 106, k));
    const b = Math.round(lerp(71, 61, k));
    return { color: `rgba(255, ${g}, ${b}, ${(lerp(0.7, 0.95, k) * alphaScale).toFixed(3)})`, width: 1.6, glow: true };
  }
  const alpha = lerp(0.16, 0.43, Math.min(1, r / 0.8)) * alphaScale;
  if (r < 0.5) return { color: `rgba(60, 200, 180, ${alpha.toFixed(3)})`, width: 1, glow: false };
  return { color: `rgba(150, 214, 230, ${alpha.toFixed(3)})`, width: 1, glow: false };
}

/** One style per contour level, worked out once so the frame loop only reads them. */
function lineStyles(levels: number, alphaScale: number): readonly LineStyle[] {
  return Array.from({ length: levels }, (_, index) => lineStyle(index, levels, alphaScale));
}

function strokeSegments(ctx: CanvasRenderingContext2D, segments: readonly number[], step: number): void {
  ctx.beginPath();
  for (let i = 0; i < segments.length; i += 4) {
    ctx.moveTo(segments[i] * step, segments[i + 1] * step);
    ctx.lineTo(segments[i + 2] * step, segments[i + 3] * step);
  }
  ctx.stroke();
}

/** Writes the status wash for one field value straight into the pixel buffer: flare for ACT, amber for WATCH, teal for LOW. */
function writeTint(data: Uint8ClampedArray, offset: number, value: number): void {
  if (value >= ACT_MIN) {
    data[offset] = 255;
    data[offset + 1] = 106;
    data[offset + 2] = 61;
    data[offset + 3] = Math.round(255 * (0.17 + ((value - ACT_MIN) / (1 - ACT_MIN)) * 0.2));
  } else if (value >= LOW_MAX) {
    data[offset] = 255;
    data[offset + 1] = 181;
    data[offset + 2] = 71;
    data[offset + 3] = Math.round(255 * (0.09 + ((value - LOW_MAX) / (ACT_MIN - LOW_MAX)) * 0.07));
  } else {
    data[offset] = 60;
    data[offset + 1] = 200;
    data[offset + 2] = 180;
    data[offset + 3] = Math.round(255 * (0.025 + (value / LOW_MAX) * 0.08));
  }
}

/**
 * Everything a canvas needs between frames lives in this closure. Buffers, line styles and the sweep layer are built
 * on resize, so a frame allocates nothing per cell or per contour level, only the sampler for that instant.
 */
export function createRenderer(canvas: HTMLCanvasElement, kind: FieldKind, step: (width: number) => number): Renderer {
  const context = canvas.getContext('2d');
  if (!context) throw new Error('2D canvas is not available');
  const ctx: CanvasRenderingContext2D = context;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let cell = 8;
  let cols = 0;
  let rows = 0;
  let values = new Float32Array(0);
  let fxs = new Float32Array(0);
  let fys = new Float32Array(0);
  let bounds: Bounds = { fx0: 0, fx1: 1, fy0: 0, fy1: 1 };
  const segments: number[] = [];
  const styles = kind === 'band' ? lineStyles(BAND_LEVELS, BAND_ALPHA) : kind === 'hero' ? lineStyles(HERO_LEVELS, 1) : [];
  const sweep = kind === 'hero' ? document.createElement('canvas') : null;
  const sweepCtx = sweep?.getContext('2d') ?? null;
  let sweepRadius = 0;
  let sweepSide = 0;
  let sweepX = 0;
  let sweepY = 0;
  const heat = kind === 'probe' ? document.createElement('canvas') : null;
  const heatCtx = heat?.getContext('2d') ?? null;
  let heatImage: ImageData | null = null;

  /** Paints the radar wedge once, leading edge at angle zero: an eased conic fade, then a radial fall-off. */
  function paintSweep(): void {
    if (!sweep || !sweepCtx) return;
    const centre = fromWorld(bounds, WATCHED_SITE.fx, WATCHED_SITE.fy, width, height);
    sweepX = centre.x;
    sweepY = centre.y;
    sweepRadius = Math.min(width, height) * (width < SWEEP_SMALL_BELOW ? 0.22 : 0.27);
    sweepSide = Math.ceil(sweepRadius * 2);
    const pixels = Math.max(1, Math.round(sweepSide * dpr));
    sweep.width = pixels;
    sweep.height = pixels;
    sweepCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sweepCtx.globalCompositeOperation = 'source-over';
    const fan = sweepCtx.createConicGradient(0, sweepRadius, sweepRadius);
    fan.addColorStop(0, 'rgba(255, 181, 71, 0.2)');
    fan.addColorStop(0.004, 'rgba(255, 181, 71, 0)');
    fan.addColorStop(1 - TRAIL, 'rgba(255, 181, 71, 0)');
    for (let k = 1; k <= SWEEP_STOPS; k += 1) {
      const u = k / SWEEP_STOPS;
      fan.addColorStop(1 - TRAIL + TRAIL * u, `rgba(255, 181, 71, ${(0.2 * u * u).toFixed(4)})`);
    }
    sweepCtx.fillStyle = fan;
    sweepCtx.fillRect(0, 0, sweepSide, sweepSide);
    sweepCtx.globalCompositeOperation = 'destination-in';
    const fade = sweepCtx.createRadialGradient(sweepRadius, sweepRadius, 0, sweepRadius, sweepRadius, sweepRadius);
    fade.addColorStop(0, 'rgba(0, 0, 0, 1)');
    fade.addColorStop(0.65, 'rgba(0, 0, 0, 0.55)');
    fade.addColorStop(1, 'rgba(0, 0, 0, 0)');
    sweepCtx.fillStyle = fade;
    sweepCtx.fillRect(0, 0, sweepSide, sweepSide);
  }

  function resize(w: number, h: number, ratio: number, next: Bounds): void {
    width = w;
    height = h;
    bounds = next;
    dpr = Math.min(ratio, MAX_DPR);
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    cell = step(w);
    cols = Math.ceil(w / cell) + 1;
    rows = Math.ceil(h / cell) + 1;
    values = new Float32Array(cols * rows);
    fxs = new Float32Array(cols);
    fys = new Float32Array(rows);
    for (let i = 0; i < cols; i += 1) fxs[i] = bounds.fx0 + ((i * cell) / w) * (bounds.fx1 - bounds.fx0);
    for (let j = 0; j < rows; j += 1) fys[j] = bounds.fy0 + ((j * cell) / h) * (bounds.fy1 - bounds.fy0);
    if (heat) {
      heat.width = cols;
      heat.height = rows;
      heatImage = heatCtx?.createImageData(cols, rows) ?? null;
    }
    paintSweep();
  }

  function sample(t: number): void {
    const field = makeSampler(t);
    for (let j = 0; j < rows; j += 1) {
      const fy = fys[j];
      const base = j * cols;
      for (let i = 0; i < cols; i += 1) values[base + i] = field(fxs[i], fy);
    }
  }

  function drawContours(glow: boolean): void {
    const levels = styles.length;
    ctx.lineCap = 'round';
    for (let l = 0; l < levels; l += 1) {
      contourSegments(values, cols, rows, (l + 1) / (levels + 1), segments);
      if (segments.length === 0) continue;
      const style = styles[l];
      ctx.strokeStyle = style.color;
      ctx.lineWidth = style.width;
      if (style.glow && glow) {
        ctx.shadowColor = GLOW_COLOR;
        ctx.shadowBlur = GLOW_BLUR;
      }
      strokeSegments(ctx, segments, cell);
      ctx.shadowBlur = 0;
      ctx.shadowColor = 'transparent';
    }
  }

  /** Turns the pre-painted wedge to the current bearing and draws the two range rings. */
  function drawSweep(t: number): void {
    if (!sweep || sweepSide === 0) return;
    ctx.save();
    ctx.translate(sweepX, sweepY);
    ctx.rotate((TURNS_PER_PERIOD * TWO_PI * t) / PERIOD);
    ctx.drawImage(sweep, -sweepRadius, -sweepRadius, sweepSide, sweepSide);
    ctx.restore();

    ctx.strokeStyle = SWEEP_RING_COLOR;
    ctx.lineWidth = 1;
    for (let i = 0; i < SWEEP_RINGS.length; i += 1) {
      ctx.beginPath();
      ctx.arc(sweepX, sweepY, sweepRadius * SWEEP_RINGS[i], 0, TWO_PI);
      ctx.stroke();
    }
  }

  function drawHeat(): void {
    if (!heat || !heatCtx || !heatImage) return;
    const data = heatImage.data;
    for (let k = 0; k < values.length; k += 1) writeTint(data, k * 4, values[k]);
    heatCtx.putImageData(heatImage, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    // Each pixel of the wash is one grid sample, so its centre, not its corner, goes on the grid point the lines are
    // traced through. Without the half-cell shift the wash sits down and to the right of its own threshold lines.
    ctx.drawImage(heat, 0, 0, cols, rows, -cell / 2, -cell / 2, cols * cell, rows * cell);
  }

  function drawProbeLines(): void {
    ctx.lineCap = 'round';
    ctx.strokeStyle = PROBE_LINE_COLOR;
    ctx.lineWidth = 1;
    for (let i = 0; i < PROBE_LEVELS.length; i += 1) {
      contourSegments(values, cols, rows, PROBE_LEVELS[i], segments);
      strokeSegments(ctx, segments, cell);
    }
    for (let i = 0; i < PROBE_THRESHOLDS.length; i += 1) {
      const threshold = PROBE_THRESHOLDS[i];
      contourSegments(values, cols, rows, threshold[0], segments);
      ctx.strokeStyle = threshold[1];
      ctx.lineWidth = threshold[2];
      strokeSegments(ctx, segments, cell);
    }
  }

  function draw(t: number): void {
    if (width === 0 || height === 0) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    sample(t);
    if (kind === 'probe') {
      drawHeat();
      drawProbeLines();
      return;
    }
    if (kind === 'band') {
      drawContours(false);
      return;
    }
    drawContours(true);
    if (showsWholeWorld(width / height)) drawSweep(t);
  }

  return { resize, draw };
}
