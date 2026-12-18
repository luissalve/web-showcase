import { useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useFieldTime } from '../../components/clock.ts';
import { useOnScreen, useSettledAnnouncement } from '../../components/hooks.ts';
import { hourlySeries } from '../../lib/forecast.ts';
import { describeRule, firstTriggerHour, hourKinds, triggeredHours } from '../../lib/rules.ts';
import type { HourKind } from '../../lib/rules.ts';
import { WATCHED_SITE } from '../../lib/sites.ts';

const MIN = 0.45;
const MAX = 0.95;
const DURATIONS = [1, 3, 6] as const;
const HOURS = 48;
const ANNOUNCE_MS = 1200;

const CELL_STYLE: Record<HourKind, string> = {
  fires: 'bg-accent',
  above: 'bg-ink/30',
  below: 'bg-ink/10',
};

export function RuleBuilder() {
  const ref = useRef<HTMLDivElement>(null);
  const active = useOnScreen(ref);
  const t = useFieldTime(active);
  const [threshold, setThreshold] = useState(0.7);
  const [duration, setDuration] = useState<(typeof DURATIONS)[number]>(3);

  const series = hourlySeries(WATCHED_SITE.fx, WATCHED_SITE.fy, t, HOURS);
  const hours = triggeredHours(series, threshold, duration);
  const first = firstTriggerHour(series, threshold, duration);
  const kinds = hourKinds(series, threshold, duration);
  const fill = ((threshold - MIN) / (MAX - MIN)) * 100;

  // The 48 h window slides with the clock, so the count changes all the time. Only a change the visitor makes is announced.
  const announcement = useSettledAnnouncement(
    `${threshold}|${duration}`,
    () => {
      const when = first === null ? 'No alert in this window.' : `First alert in about ${first} hours.`;
      return `${describeRule(WATCHED_SITE.name, threshold, duration)}. ${hours} of the next 48 hours would trigger it. ${when}`;
    },
    ANNOUNCE_MS,
  );

  return (
    <div ref={ref} className="rounded-2xl border border-line bg-lifted p-6 min-[1000px]:p-8">
      <h3 className="text-[34px] leading-none">Alert rule</h3>
      <p className="mt-3 text-[14.5px] leading-relaxed text-muted">
        Webhooks fire on a rule, not on a single reading. Pick a level and how long it must hold.
      </p>

      <div className="mt-7">
        <div className="flex items-baseline justify-between">
          <label htmlFor="threshold" className="text-[14px] font-medium">
            Threshold
          </label>
          <output htmlFor="threshold" className="font-serif text-[34px] leading-none tabular-nums">
            {threshold.toFixed(2)}
          </output>
        </div>
        <input
          id="threshold"
          type="range"
          className="range mt-1"
          min={MIN}
          max={MAX}
          step={0.01}
          value={threshold}
          style={{ '--fill': `${fill}%` } as CSSProperties}
          onChange={(event) => setThreshold(Number(event.target.value))}
        />
        <div className="mono flex justify-between !text-[11px] text-muted" aria-hidden="true">
          <span>{MIN.toFixed(2)}</span>
          <span>watch</span>
          <span>act 0.70</span>
          <span>{MAX.toFixed(2)}</span>
        </div>
      </div>

      <fieldset className="mt-6 border-0 p-0">
        <legend className="text-[14px] font-medium">Must hold for</legend>
        <div className="mt-2 grid grid-cols-3 rounded-full border border-line p-1">
          {DURATIONS.map((value) => (
            <label key={value} className="relative">
              <input
                type="radio"
                name="duration"
                value={value}
                checked={duration === value}
                onChange={() => setDuration(value)}
                className="peer sr-only"
              />
              <span className="mono flex min-h-10 cursor-pointer items-center justify-center rounded-full text-muted transition-colors peer-checked:bg-ink peer-checked:text-night peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                {value} h
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <p className="mt-8 font-serif text-[27px] leading-[1.12]">
        {describeRule(WATCHED_SITE.name, threshold, duration)}.
      </p>

      <div className="mt-6" aria-hidden="true">
        <div className="flex h-10 items-end gap-px">
          {kinds.map((kind, h) => (
            <span
              key={h}
              className={`block flex-1 rounded-[1px] transition-colors duration-150 ${CELL_STYLE[kind]}`}
              style={{ height: `${28 + series[h] * 72}%` }}
            />
          ))}
        </div>
        <div className="mono mt-2 flex justify-between !text-[11px] text-muted">
          <span>Now</span>
          <span>+24 h</span>
          <span>+48 h</span>
        </div>
      </div>

      <p className="mt-5 flex items-baseline gap-3">
        <span className="font-serif text-[56px] leading-[0.85] tabular-nums">{hours}</span>
        <span className="text-[14.5px] leading-snug text-muted">
          of the next 48 h would trigger it
          {first !== null ? (
            <>
              <br />
              <span className="mono !text-[11px]">First alert in +{first} h</span>
            </>
          ) : (
            <>
              <br />
              <span className="mono !text-[11px]">No alert in this window</span>
            </>
          )}
        </span>
      </p>
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}
