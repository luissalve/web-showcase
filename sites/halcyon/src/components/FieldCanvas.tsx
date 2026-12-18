import { useEffect, useRef } from 'react';
import { fieldNow, isReducedMotion, useReducedMotion } from './clock.ts';
import { createRenderer } from './fieldDraw.ts';
import type { FieldKind } from './fieldDraw.ts';
import { useElementSize, useOnScreen } from './hooks.ts';
import type { Bounds } from '../lib/view.ts';

interface FieldCanvasProps {
  kind: FieldKind;
  /** Which part of the world this canvas shows, for the canvas's own aspect ratio. */
  getBounds: (aspect: number) => Bounds;
  /** Grid spacing in CSS pixels for the canvas width. */
  gridStep: (width: number) => number;
  className?: string;
}

/** Draw-time budget per frame. The smoothed cost has to stay above or below a line for a while before the rate changes. */
const SLOW_FRAME_MS = 13;
const FAST_FRAME_MS = 7;
const SMOOTHING = 0.08;
const WARMUP_FRAMES = 20;
/** A field of soft lines gains nothing from a sharper canvas, and every extra pixel is sampled on each frame. */
const MAX_PIXEL_RATIO = 2;

/** One full-bleed canvas with one animation loop, paused when off screen or when the tab is hidden. */
export function FieldCanvas({ kind, getBounds, gridStep, className }: FieldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const size = useElementSize(frameRef);
  const onScreen = useOnScreen(frameRef);
  const reduced = useReducedMotion();
  const drawRef = useRef<((t: number) => void) | null>(null);
  const boundsFn = useRef(getBounds);
  const stepFn = useRef(gridStep);
  boundsFn.current = getBounds;
  stepFn.current = gridStep;

  // Build the renderer once per size change.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || size.width < 2 || size.height < 2) return undefined;
    const renderer = createRenderer(canvas, kind, (w) => stepFn.current(w));
    const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
    renderer.resize(size.width, size.height, ratio, boundsFn.current(size.width / size.height));
    drawRef.current = renderer.draw;
    renderer.draw(fieldNow());
    return () => {
      drawRef.current = null;
    };
  }, [kind, size.width, size.height]);

  // The animation loop: one rAF, running only while visible and while motion is allowed.
  useEffect(() => {
    if (!onScreen || reduced) return undefined;
    let raf = 0;
    let skip = 1;
    let counter = 0;
    let drawn = 0;
    let cost = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      counter += 1;
      if (counter % skip !== 0) return;
      const draw = drawRef.current;
      if (!draw) return;
      const started = performance.now();
      draw(fieldNow());
      const elapsed = performance.now() - started;
      drawn += 1;
      // The first frames pay for compilation and layout, so they do not count towards the average.
      if (drawn <= WARMUP_FRAMES) {
        cost = elapsed;
        return;
      }
      cost += (elapsed - cost) * SMOOTHING;
      if (skip === 1 && cost > SLOW_FRAME_MS) skip = 2;
      else if (skip === 2 && cost < FAST_FRAME_MS) skip = 1;
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [onScreen, reduced]);

  // With reduced motion the field is one still frame; repaint it when it becomes visible or resizes.
  useEffect(() => {
    if (isReducedMotion() && drawRef.current) drawRef.current(fieldNow());
  }, [reduced, onScreen, size.width, size.height]);

  return (
    <div ref={frameRef} className={className} aria-hidden="true">
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
