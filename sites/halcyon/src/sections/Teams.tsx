import { useRef } from 'react';
import type { CSSProperties } from 'react';
import { useOnceOnScreen } from '../components/hooks.ts';
import { Eyebrow } from '../components/Eyebrow.tsx';
import { Reveal } from '../components/Reveal.tsx';
import { STATUS_COLOR } from '../components/Status.tsx';
import { statusOf } from '../lib/field.ts';
import { leadLabel, minutesToClock } from '../lib/format.ts';
import { TIMELINE_BARS, BAR_MINUTES, PLAYS, buildTimeline } from '../lib/plays.ts';
import type { PlayDef, Timeline as TimelineData } from '../lib/plays.ts';

/** The venue scenario: minutes after the alert at which the doors close and the car park is empty. */
const DOORS_CLOSE_MINUTES = 30;
const CAR_PARK_CLEAR_MINUTES = 70;

interface Copy {
  team: string;
  place: string;
  story: (line: TimelineData) => string;
  action: (line: TimelineData) => string;
  arrivalLabel: string;
}

/** Words for each scenario. Every time and duration is filled in from the timeline read off the field. */
const COPY: readonly Copy[] = [
  {
    team: 'Logistics',
    place: 'Rail yard',
    story: (line) =>
      `A crosswind line is forecast over the viaduct. Dispatch sees WATCH at ${minutesToClock(line.alertAt)}, holds two freight paths and sends three trains to the loop siding, ${nbsp(leadLabel(line.leadMinutes))} before gusts reach ACT.`,
    action: () => 'Three trains held before the viaduct closure',
    arrivalLabel: 'Gusts above 70 km/h',
  },
  {
    team: 'Retail',
    place: 'Cold store',
    story: (line) =>
      `Freezing fog is due on the ring road after midnight. A rule set at 0.30 fires at ${minutesToClock(line.alertAt)}, so the chilled run leaves before the first icy patch instead of after the road reopens.`,
    action: () => 'Chilled order delivered ahead of the ice',
    arrivalLabel: 'Ice on the ring road',
  },
  {
    team: 'Venues',
    place: 'Marlow Park Pavilion',
    story: (line) =>
      `A squall line closes on the open-air stage. The alert lands at ${minutesToClock(line.alertAt)}, the last set is cut, doors close at ${minutesToClock(line.alertAt + DOORS_CLOSE_MINUTES)} and the car park is clear by ${minutesToClock(line.alertAt + CAR_PARK_CLEAR_MINUTES)}.`,
    action: (line) => `Car park clear ${nbsp(leadLabel(line.leadMinutes - CAR_PARK_CLEAR_MINUTES))} before the squall`,
    arrivalLabel: 'Hail and 60 km/h gusts',
  },
];

const CHART_H = 96;
const nbsp = (text: string) => text.replace(/ /g, '\u00A0');
const LABEL_EVERY = 6;
const TIGHT_GAP = 7;

function Timeline({ play, line, copy }: { play: PlayDef; line: TimelineData; copy: Copy }) {
  const ref = useRef<HTMLElement>(null);
  const shown = useOnceOnScreen(ref);
  const arrival = statusOf(play.arriveLevel);
  const colour = STATUS_COLOR[arrival];
  const barW = 100 / TIMELINE_BARS;
  // Close together, the two labels sit either side of their lines instead of on top of each other.
  const tight = line.arriveIndex - line.alertIndex < TIGHT_GAP;
  const mid = (index: number) => `${(index + 0.5) * barW}%`;
  const label = `${play.verb}: alert at ${minutesToClock(line.alertAt)}, ${arrival} at ${minutesToClock(line.arriveAt)}, ${leadLabel(line.leadMinutes)} of lead time`;
  const bracket: CSSProperties = {
    left: mid(line.alertIndex),
    width: `calc(${mid(line.arriveIndex)} - ${mid(line.alertIndex)})`,
    transform: shown ? 'scaleX(1)' : 'scaleX(0)',
    transformOrigin: 'left',
    transition: 'transform 0.7s var(--ease-out-quart) 0.1s',
  };
  const arriveMark: CSSProperties = { opacity: shown ? 1 : 0, transition: 'opacity 0.3s ease-out 0.6s' };

  return (
    <figure ref={ref} className="m-0 rounded-2xl border border-line bg-lifted p-5 min-[640px]:p-6" aria-label={label}>
      <div className="mono flex items-center justify-between !text-[11px] text-muted">
        <span>
          Rule ≥ {play.alertLevel.toFixed(2)} · weather {arrival} ≥ {play.arriveLevel.toFixed(2)}
        </span>
        <span className="hidden min-[560px]:inline">12 h · 30 min bars</span>
      </div>

      <div className="relative mt-16" style={{ height: CHART_H }} aria-hidden="true">
        {[play.alertLevel, play.arriveLevel].map((level, i) => (
          <span
            key={level}
            className="absolute inset-x-0 border-t border-dashed"
            style={{ bottom: `${level * 100}%`, borderColor: i === 0 ? 'rgb(255 201 130 / 0.55)' : colour, opacity: i === 0 ? 1 : 0.7 }}
          />
        ))}
        <div className="absolute inset-0 flex items-end gap-[3px]">
          {line.bars.map((value, k) => (
            <span
              key={k}
              className="block flex-1 origin-bottom rounded-[1px]"
              style={{
                height: `${Math.max(value, 0.03) * 100}%`,
                background: STATUS_COLOR[statusOf(value)],
                opacity: k < line.alertIndex ? 0.45 : 0.95,
              }}
            />
          ))}
        </div>

        <Pin side={tight ? 'before' : 'centre'} left={mid(line.alertIndex)} label="Alert fired" time={minutesToClock(line.alertAt)} colour="var(--color-accent)" />
        <div style={arriveMark}>
          <Pin side={tight ? 'after' : 'centre'} left={mid(line.arriveIndex)} label={`${arrival} arrives`} time={minutesToClock(line.arriveAt)} colour={colour} />
        </div>
      </div>

      <div className="relative mt-3 h-6" aria-hidden="true">
        <span className="absolute top-1/2 h-px bg-accent" style={bracket} />
        <span className="absolute top-[7px] h-[10px] w-px bg-accent" style={{ left: mid(line.alertIndex) }} />
        <span className="absolute top-[7px] h-[10px] w-px" style={{ left: mid(line.arriveIndex), background: colour, ...arriveMark }} />
      </div>

      <div className="relative h-4" aria-hidden="true">
        {Array.from({ length: Math.ceil(TIMELINE_BARS / LABEL_EVERY) }, (_, k) => (
          <span
            key={k}
            className="mono absolute top-0 -translate-x-1/2 !text-[11px] text-muted first:translate-x-0"
            style={{ left: `${(k * LABEL_EVERY * 100) / TIMELINE_BARS}%` }}
          >
            {minutesToClock(line.startAt + k * LABEL_EVERY * BAR_MINUTES)}
          </span>
        ))}
      </div>

      <figcaption className="mt-6 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-t border-line pt-5">
        <span className="font-serif text-[48px] leading-none">{leadLabel(line.leadMinutes)}</span>
        <span className="text-[14px] text-muted">of lead time · {copy.arrivalLabel}</span>
      </figcaption>
    </figure>
  );
}

type PinSide = 'before' | 'centre' | 'after';
const PIN_ANCHOR: Record<PinSide, string> = {
  before: '-translate-x-full pr-2 text-right',
  centre: '-translate-x-1/2 text-center',
  after: 'pl-2 text-left',
};

function Pin({ left, label, time, colour, side }: { left: string; label: string; time: string; colour: string; side: PinSide }) {
  return (
    <>
      <span className="absolute -top-[4px] bottom-0 w-px" style={{ left, background: colour, opacity: 0.8 }} />
      <span className={`absolute -top-[52px] ${PIN_ANCHOR[side]}`} style={{ left }}>
        <span className="mono block whitespace-nowrap !text-[11px]" style={{ color: colour }}>
          {label}
        </span>
        <span className="block font-serif text-[24px] leading-none tabular-nums">{time}</span>
      </span>
    </>
  );
}

export function Teams() {
  const lines = PLAYS.map(buildTimeline);

  return (
    <section id="teams" className="relative bg-night py-16 min-[901px]:py-24" aria-labelledby="teams-title">
      <div className="shell">
        <Reveal>
          <Eyebrow index="04" label="Teams" />
          <h2 id="teams-title" className="mt-5 max-w-[1100px] text-[clamp(52px,7.4vw,118px)] leading-[0.94] tracking-[-0.015em]">
            The score does not stop the weather. <em className="text-accent">It buys the hour</em> to act first.
          </h2>
        </Reveal>

        <div className="mt-14 grid gap-12 min-[1000px]:mt-20 min-[1000px]:gap-0">
          {PLAYS.map((play, index) => {
            const copy = COPY[index];
            const line = lines[index];
            const flip = index % 2 === 1;
            return (
              <Reveal
                key={play.verb}
                className="grid gap-8 border-t border-line pt-10 min-[1000px]:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] min-[1000px]:items-center min-[1000px]:gap-16 min-[1000px]:py-12"
              >
                <div className={flip ? 'min-[1000px]:order-2' : ''}>
                  <p className="mono text-muted">
                    0{index + 1} · {copy.team} · {copy.place}
                  </p>
                  <h3 className="mt-3 text-[clamp(56px,6.4vw,96px)] leading-[0.92]">{play.verb}</h3>
                  <p className="mt-5 max-w-[500px] text-[16.5px] leading-relaxed text-muted">{copy.story(line)}</p>
                  <p className="mt-4 text-[15px] font-medium">{copy.action(line)}</p>
                </div>
                <div className={flip ? 'min-[1000px]:order-1' : ''}>
                  <Timeline play={play} line={line} copy={copy} />
                </div>
              </Reveal>
            );
          })}
        </div>
        <p className="mt-6 max-w-[560px] text-[12.5px] leading-snug text-faint">
          Each timeline is read from the field at the place named, over a 12 h window. The times are the field&rsquo;s own
          invented clock; the scenarios are examples.
        </p>
      </div>
    </section>
  );
}
