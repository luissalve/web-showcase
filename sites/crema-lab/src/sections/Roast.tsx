import { memo, useCallback, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { useInView } from '../hooks/useInView.ts';
import { useMediaQuery } from '../hooks/useMediaQuery.ts';
import { useReducedMotion } from '../hooks/useReducedMotion.ts';
import { RoastBean } from '../components/RoastBean.tsx';
import {
  FIRST_CRACK_END,
  FIRST_CRACK_START,
  PHASES,
  ROAST_DURATION,
  beanColour,
  curvePoints,
  formatClock,
  phaseAt,
  rateOfRise,
  temperatureAt,
} from '../lib/roast.ts';
import SplitText from '../reactbits/SplitText.tsx';

interface Geometry {
  readonly w: number;
  readonly h: number;
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
  readonly axisSize: number;
  readonly labelSize: number;
}

const WIDE: Geometry = { w: 1000, h: 440, left: 64, right: 968, top: 62, bottom: 392, axisSize: 15, labelSize: 13 };
/** Taller chart for phones, with the phase labels on two rows. */
const NARROW: Geometry = { w: 1000, h: 760, left: 84, right: 968, top: 150, bottom: 690, axisSize: 30, labelSize: 29 };
const T_MIN = 80;
const T_MAX = 240;
const PLAY_MS = 7000;
const KEY_STEP = 5;
const KEY_JUMP = 30;
const BATCH_NUMBER = 41;
const NARROW_QUERY = '(max-width: 900px)';
const NARROW_LABELS: Readonly<Record<string, string>> = { 'first-crack': 'CRACK', development: 'DEV.' };

const xOf = (g: Geometry, seconds: number) => g.left + (seconds / ROAST_DURATION) * (g.right - g.left);
const yOf = (g: Geometry, celsius: number) => g.bottom - ((celsius - T_MIN) / (T_MAX - T_MIN)) * (g.bottom - g.top);
const secondsAt = (g: Geometry, x: number) => ((x - g.left) / (g.right - g.left)) * ROAST_DURATION;
const clampSeconds = (value: number) => Math.min(ROAST_DURATION, Math.max(0, value));
const pathFor = (g: Geometry) =>
  curvePoints(5)
    .map(([t, c], i) => `${i === 0 ? 'M' : 'L'}${xOf(g, t).toFixed(1)} ${yOf(g, c).toFixed(1)}`)
    .join(' ');
const PATHS = { wide: pathFor(WIDE), narrow: pathFor(NARROW) } as const;
const DROP_TEMPERATURE = Math.round(temperatureAt(ROAST_DURATION));

const Y_TICKS = [100, 140, 180, 220];
const X_TICKS = [0, 120, 240, 360, 480, 600];
const PHASE_TINT_OPACITY = 0.16;

/** The title block never changes, so scrubbing does not render it again. */
const RoastHead = memo(function RoastHead() {
  return (
    <header className="roast-head">
      <SplitText
        tag="h2"
        text="From green to cup"
        className="roast-title"
        textAlign="left"
        splitType="words"
        delay={90}
        duration={1}
        rootMargin="-40px"
      />
      <span id="roast-title" className="sr-only">
        From green to cup, an interactive roast curve
      </span>
      <p className="roast-intro">
        Ten and a half minutes in the drum, Tuesday mornings. Drag along the curve and watch one bean change.
      </p>
    </header>
  );
});

interface BackdropProps {
  readonly g: Geometry;
  readonly narrow: boolean;
  readonly phaseId: string;
}

/** The parts of the chart that change only with the phase: bands, labels, grid, axis and the unplayed curve. */
const ChartBackdrop = memo(function ChartBackdrop({ g, narrow, phaseId }: BackdropProps) {
  const labelRows = narrow ? [g.top - 14, g.top - 64] : [g.top - 8, g.top - 8];
  return (
    <>
      {PHASES.map((item, index) => {
        const x0 = xOf(g, item.start);
        const x1 = xOf(g, item.end);
        const mid = (item.start + item.end) / 2;
        return (
          <g key={item.id}>
            <rect x={x0} y={g.top - (narrow ? 96 : 28)} width={x1 - x0} height={g.bottom - g.top + (narrow ? 96 : 28)} fill={beanColour(mid)} opacity={PHASE_TINT_OPACITY + (index % 2) * 0.05} />
            <text
              x={x0 + (x1 - x0) / 2}
              y={labelRows[index % 2]}
              textAnchor="middle"
              className="roast-phase-label"
              fontSize={g.labelSize}
              data-on={item.id === phaseId}
            >
              {(narrow ? NARROW_LABELS[item.id] : undefined) ?? (item.id === 'first-crack' ? 'CRACK' : item.label.toUpperCase())}
            </text>
          </g>
        );
      })}
      {Y_TICKS.map((tick) => (
        <g key={tick}>
          <line x1={g.left} x2={g.right} y1={yOf(g, tick)} y2={yOf(g, tick)} className="roast-grid-line" />
          <text x={g.left - 12} y={yOf(g, tick) + g.axisSize / 3} textAnchor="end" className="roast-axis" fontSize={g.axisSize}>
            {tick}°
          </text>
        </g>
      ))}
      {X_TICKS.filter((tick) => !narrow || tick % 240 === 0 || tick === 600).map((tick) => (
        <text key={tick} x={xOf(g, tick)} y={g.bottom + g.axisSize * 2} textAnchor="middle" className="roast-axis" fontSize={g.axisSize}>
          {formatClock(tick)}
        </text>
      ))}
      <path d={narrow ? PATHS.narrow : PATHS.wide} fill="none" stroke="#fff" strokeOpacity="0.28" strokeWidth={narrow ? 9 : 5} strokeLinecap="round" />
    </>
  );
});

export function Roast() {
  const reduced = useReducedMotion();
  const narrow = useMediaQuery(NARROW_QUERY);
  const g = narrow ? NARROW : WIDE;
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(sectionRef, '-20% 0px -20% 0px', true);
  const [seconds, setSeconds] = useState(0);
  const [dragging, setDragging] = useState(false);
  const touched = useRef(false);
  const played = useRef(false);

  // Plays once as the section scrolls in. The visitor takes over from the first touch.
  useEffect(() => {
    if (!inView || played.current || touched.current) return undefined;
    played.current = true;
    if (reduced) {
      setSeconds(FIRST_CRACK_END);
      return undefined;
    }
    let frame = 0;
    let finished = false;
    const start = performance.now();
    const tick = (now: number) => {
      if (touched.current) {
        finished = true;
        return;
      }
      const ratio = Math.min(1, (now - start) / PLAY_MS);
      const eased = 1 - (1 - ratio) ** 2;
      setSeconds(eased * ROAST_DURATION);
      if (ratio < 1) frame = requestAnimationFrame(tick);
      else finished = true;
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      // Cut short, for example by a change of motion preference: the next run may play it again.
      if (!finished) played.current = false;
    };
  }, [inView, reduced]);

  const move = useCallback(
    (clientX: number) => {
      const track = trackRef.current;
      if (!track) return;
      const box = track.getBoundingClientRect();
      if (box.width === 0) return;
      setSeconds(clampSeconds(secondsAt(g, (clientX - box.left) * (g.w / box.width))));
    },
    [g],
  );

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    touched.current = true;
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.focus({ preventScroll: true });
    move(event.clientX);
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (dragging) move(event.clientX);
  };
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, (t: number) => number> = {
      ArrowRight: (t) => t + KEY_STEP,
      ArrowUp: (t) => t + KEY_STEP,
      ArrowLeft: (t) => t - KEY_STEP,
      ArrowDown: (t) => t - KEY_STEP,
      PageUp: (t) => t + KEY_JUMP,
      PageDown: (t) => t - KEY_JUMP,
      Home: () => 0,
      End: () => ROAST_DURATION,
    };
    const next = keys[event.key];
    if (!next) return;
    event.preventDefault();
    touched.current = true;
    setSeconds((current) => clampSeconds(next(current)));
  };

  const temperature = temperatureAt(seconds);
  const rate = rateOfRise(seconds);
  const phase = phaseAt(seconds);
  const cursorX = xOf(g, seconds);
  const cursorY = yOf(g, temperature);
  const colour = beanColour(seconds);
  const cracking = seconds >= FIRST_CRACK_START && seconds < FIRST_CRACK_END;

  return (
    <section id="roast" ref={sectionRef} className="roast" aria-labelledby="roast-title">
      <RoastHead />

      <div className="roast-grid">
        <div className="roast-bean-card">
          <RoastBean seconds={seconds} />
          <p className="roast-crack" data-on={cracking} aria-hidden="true">
            Crack!
          </p>
          <p className="roast-live" aria-hidden="true">
            <strong>{formatClock(seconds)}</strong>
            <span>
              {Math.round(temperature)}°C · {phase.label}
            </span>
          </p>
          <p className="roast-tag" aria-hidden="true">
            Batch {BATCH_NUMBER} · Tue · drop {DROP_TEMPERATURE}°C
          </p>
        </div>

        <div className="roast-chart">
          <div
            ref={trackRef}
            className="roast-track"
            role="slider"
            tabIndex={0}
            aria-label="Roast time"
            aria-orientation="horizontal"
            aria-valuemin={0}
            aria-valuemax={ROAST_DURATION}
            aria-valuenow={Math.round(seconds)}
            aria-valuetext={`${formatClock(seconds)}, ${Math.round(temperature)} degrees, ${phase.label}`}
            data-dragging={dragging}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onKeyDown={onKeyDown}
          >
            <svg viewBox={`0 0 ${g.w} ${g.h}`} aria-hidden="true" className="roast-svg">
              <ChartBackdrop g={g} narrow={narrow} phaseId={phase.id} />
              <clipPath id="roast-played">
                <rect x="0" y="0" width={cursorX} height={g.h} />
              </clipPath>
              <path
                d={narrow ? PATHS.narrow : PATHS.wide}
                fill="none"
                stroke="#F2C79C"
                strokeWidth={narrow ? 11 : 6}
                strokeLinecap="round"
                clipPath="url(#roast-played)"
              />
              <line x1={cursorX} x2={cursorX} y1={g.top} y2={g.bottom} className="roast-cursor" />
            </svg>
            <span
              className="roast-thumb"
              style={{ left: `${(cursorX / g.w) * 100}%`, top: `${(cursorY / g.h) * 100}%`, background: colour }}
              aria-hidden="true"
            />
          </div>
          <p className="roast-hint">Drag the curve, or focus it and use the arrow keys.</p>
        </div>

        <dl className="roast-read">
          <div>
            <dt>Time</dt>
            <dd>{formatClock(seconds)}</dd>
          </div>
          <div>
            <dt>Drum</dt>
            <dd>{Math.round(temperature)}°C</dd>
          </div>
          <div>
            <dt>Rate of rise</dt>
            <dd>
              {Math.max(0, rate).toFixed(0)}
              <small>°/min</small>
            </dd>
          </div>
          <div className="roast-read-phase">
            <dt>Phase</dt>
            <dd>{phase.label}</dd>
          </div>
        </dl>

        <p className="roast-note" aria-live="polite">
          {phase.note}
        </p>
      </div>
    </section>
  );
}
