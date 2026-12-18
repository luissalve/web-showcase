import { useCallback, useId, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { useFieldTime } from '../components/clock.ts';
import { Eyebrow } from '../components/Eyebrow.tsx';
import { FieldCanvas } from '../components/FieldCanvas.tsx';
import { useElementSize, useOnScreen } from '../components/hooks.ts';
import { Reveal } from '../components/Reveal.tsx';
import { STATUS_COLOR, StatusBadge, formatRisk } from '../components/Status.tsx';
import { fieldAt, statusOf } from '../lib/field.ts';
import { hourlySeries } from '../lib/forecast.ts';
import { HERO_SITES, WATCHED_SITE, formatGeo, toGeo } from '../lib/sites.ts';
import { clampToBounds, fromWorld, probeBounds, toWorld } from '../lib/view.ts';
import { NextHours } from './probe/NextHours.tsx';
import { PinnedList } from './probe/PinnedList.tsx';
import type { Pin } from './probe/PinnedList.tsx';

const KEY_STEP = 0.012;
const KEY_STEP_BIG = 0.05;
const MAX_PINS = 4;
const probeGrid = (width: number) => (width < 500 ? 7 : 6);

interface Point {
  fx: number;
  fy: number;
}

const START: Point = { fx: WATCHED_SITE.fx, fy: WATCHED_SITE.fy };

export function Probe() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const active = useOnScreen(sectionRef);
  const t = useFieldTime(active);
  const size = useElementSize(stageRef);
  const [point, setPoint] = useState<Point>(START);
  const [pins, setPins] = useState<readonly Pin[]>([]);
  const [note, setNote] = useState('');
  const nextPin = useRef(1);
  const helpId = useId();

  const bounds = useMemo(() => probeBounds(size.width > 0 ? size.width / size.height : 2), [size.width, size.height]);
  const risk = fieldAt(point.fx, point.fy, t);
  const status = statusOf(risk);
  const next6 = hourlySeries(point.fx, point.fy, t, 7).slice(1);
  const geo = toGeo(point.fx, point.fy);
  const cross = fromWorld(bounds, point.fx, point.fy, size.width, size.height);

  const moveTo = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      const rect = event.currentTarget.getBoundingClientRect();
      const world = toWorld(bounds, event.clientX - rect.left, event.clientY - rect.top, rect.width, rect.height);
      setPoint(clampToBounds(bounds, world.fx, world.fy));
    },
    [bounds],
  );

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' || event.buttons === 1) moveTo(event);
  };
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    moveTo(event);
    if (event.pointerType !== 'mouse') event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? KEY_STEP_BIG : KEY_STEP;
    const delta: Record<string, Point> = {
      ArrowLeft: { fx: -step, fy: 0 },
      ArrowRight: { fx: step, fy: 0 },
      ArrowUp: { fx: 0, fy: -step },
      ArrowDown: { fx: 0, fy: step },
    };
    const move = delta[event.key];
    if (!move) return;
    event.preventDefault();
    const moved = clampToBounds(bounds, point.fx + move.fx, point.fy + move.fy);
    setPoint(moved);
    const value = fieldAt(moved.fx, moved.fy, t);
    setNote(`Risk ${formatRisk(value)}, ${statusOf(value)}, at ${formatGeo(toGeo(moved.fx, moved.fy))}`);
  };

  const pin = () => {
    if (pins.length >= MAX_PINS) return;
    if (pins.some((p) => Math.hypot(p.fx - point.fx, p.fy - point.fy) < 0.004)) {
      setNote('That point is already pinned.');
      return;
    }
    const id = nextPin.current;
    nextPin.current += 1;
    setPins((previous) => [...previous, { id, fx: point.fx, fy: point.fy }]);
    setNote(`Pinned ${formatGeo(geo)}. ${pins.length + 1} of ${MAX_PINS} pinned.`);
  };

  const unpin = (id: number) => {
    setPins((previous) => previous.filter((p) => p.id !== id));
    setNote('Pin removed.');
  };

  return (
    <section id="probe" ref={sectionRef} className="relative bg-night py-16 min-[901px]:py-24" aria-labelledby="probe-title">
      <div className="shell">
        <Reveal className="grid gap-6 min-[901px]:grid-cols-[1fr_auto] min-[901px]:items-end">
          <div>
            <Eyebrow index="02" label="Ask any point" />
            <h2 id="probe-title" className="mt-5 max-w-[760px] text-[clamp(44px,5.2vw,76px)] leading-[0.98]">
              Ask any point on the map.<br /> <em className="text-accent">It answers in an hour.</em>
            </h2>
          </div>
          <p className="max-w-[360px] text-[16px] leading-relaxed text-muted">
            Move the pointer, drag, or focus the map and use the arrow keys. Every figure beside it is read from the
            field under the crosshair.
          </p>
        </Reveal>

        <Reveal delay={0.1} className="mt-14 grid gap-6 min-[1000px]:grid-cols-[minmax(0,1fr)_360px]">
          <div
            ref={stageRef}
            role="group"
            tabIndex={0}
            aria-label="Risk map. Move the crosshair with the arrow keys; hold Shift for larger steps."
            aria-describedby={helpId}
            onPointerMove={onPointerMove}
            onPointerDown={onPointerDown}
            onKeyDown={onKeyDown}
            className="relative aspect-square cursor-crosshair touch-pan-y overflow-hidden rounded-2xl border border-line bg-lifted min-[640px]:aspect-[16/10] min-[1000px]:aspect-auto min-[1000px]:min-h-[500px]"
          >
            <FieldCanvas kind="probe" getBounds={probeBounds} gridStep={probeGrid} className="absolute inset-0" />
            {size.width > 0 ? (
              <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                <div
                  className="absolute left-0 top-0 h-px w-full bg-ink/25"
                  style={{ transform: `translateY(${cross.y}px)` }}
                />
                <div
                  className="absolute left-0 top-0 h-full w-px bg-ink/25"
                  style={{ transform: `translateX(${cross.x}px)` }}
                />
                <div className="absolute left-0 top-0" style={{ transform: `translate(${cross.x}px, ${cross.y}px)` }}>
                  <span
                    className="absolute -left-[14px] -top-[14px] block h-7 w-7 rounded-full border-2"
                    style={{ borderColor: STATUS_COLOR[status], boxShadow: '0 0 0 4px rgb(5 8 15 / 0.55)' }}
                  />
                  <span className="absolute -left-[3px] -top-[3px] block h-1.5 w-1.5 rounded-full bg-ink" />
                </div>
              </div>
            ) : null}
            {size.width > 0
              ? HERO_SITES.map((site) => {
                  const spot = fromWorld(bounds, site.fx, site.fy, size.width, size.height);
                  if (spot.x < 0 || spot.x > size.width || spot.y < 0 || spot.y > size.height) return null;
                  return (
                    <span
                      key={site.id}
                      className="mono pointer-events-none absolute left-0 top-0 !text-[11px] text-ink [text-shadow:0_0_3px_#05080f,0_0_3px_#05080f,0_0_7px_#05080f]"
                      style={{ transform: `translate(${spot.x + 12}px, ${spot.y - 18}px)` }}
                      aria-hidden="true"
                    >
                      <span className="absolute -left-[15px] top-[17px] block h-1.5 w-1.5 rounded-full bg-ink" />
                      S{site.id}
                    </span>
                  );
                })
              : null}
            <ul className="mono pointer-events-none absolute bottom-3 left-4 m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 !text-[11px] text-muted" aria-hidden="true">
              <li className="flex items-center gap-1.5"><span className="h-px w-4 bg-amber" />0.45 watch</li>
              <li className="flex items-center gap-1.5"><span className="h-0.5 w-4 bg-flare" />0.70 act</li>
            </ul>
          </div>

          <div className="flex flex-col gap-6">
            <section aria-label="Reading at the crosshair" className="rounded-2xl border border-line bg-lifted p-6">
              <p className="mono text-muted">{formatGeo(geo)}</p>
              <div className="mt-4 flex items-end gap-4">
                <span className="font-serif text-[96px] leading-[0.8] tabular-nums">{formatRisk(risk)}</span>
                <StatusBadge status={status} className="mb-1.5" />
              </div>
              <p className="mono mt-6 text-muted">Next 6 h</p>
              <NextHours values={next6} />
              <button
                type="button"
                className="btn btn-ghost mt-6 w-full"
                onClick={pin}
                disabled={pins.length >= MAX_PINS}
                aria-describedby={helpId}
              >
                {pins.length >= MAX_PINS ? `${MAX_PINS} of ${MAX_PINS} pinned` : 'Pin this point'}
              </button>
              <p id={helpId} className="mt-3 text-[12.5px] leading-snug text-faint">
                Invented coordinates. Nothing is sent anywhere; pins live in this tab only.
              </p>
            </section>
            <PinnedList pins={pins} t={t} onRemove={unpin} max={MAX_PINS} />
          </div>
        </Reveal>
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {note}
      </p>
    </section>
  );
}
