import type { CSSProperties } from 'react';
import { useFieldTime } from '../../components/clock.ts';
import { STATUS_COLOR, StatusBadge, formatRisk } from '../../components/Status.tsx';
import { ACT_MIN, statusOf } from '../../lib/field.ts';
import { forecastBars } from '../../lib/forecast.ts';
import { WATCHED_SITE, siteLabel } from '../../lib/sites.ts';

const AXIS = ['Now', '+12 h', '+24 h', '+36 h', '+48 h'];
const CHART_HEIGHT = 76;
const HOURS_PER_BAR = 2;

/** The chart in one sentence, for readers who cannot see the bars. */
function chartSummary(bars: readonly number[]): string {
  const actAt = bars.findIndex((value) => value >= ACT_MIN);
  const act =
    actAt < 0
      ? 'staying below the act threshold'
      : actAt === 0
        ? 'at or above the act threshold now'
        : `reaching the act threshold in about ${actAt * HOURS_PER_BAR} hours`;
  return `Forecast risk for the next 48 hours: ${formatRisk(bars[0])} now, peak ${formatRisk(Math.max(...bars))}, ${act}.`;
}

/**
 * The panel replays a storm on a loop, so its status flips every few seconds. Nothing here is a live region: read
 * out, that would talk over the page for as long as the hero is on screen. The figures are there to be read on demand.
 */
export function ForecastPanel({ active }: { active: boolean }) {
  const t = useFieldTime(active);
  const bars = forecastBars(WATCHED_SITE, t);
  const risk = bars[0];
  const status = statusOf(risk);

  return (
    <section aria-labelledby="forecast-title" className="glass enter w-full rounded-2xl p-5 min-[901px]:w-[340px]" style={{ '--i': 5 } as CSSProperties}>
      <div className="flex items-start justify-between gap-3">
        <h2 id="forecast-title" className="!font-sans text-[14px] font-medium leading-tight">
          {siteLabel(WATCHED_SITE)}
        </h2>
        <span className="mono !text-[11px] text-muted">Next 48 h</span>
      </div>

      <div className="mt-3 flex items-end gap-3">
        <span className="font-serif text-[46px] leading-[0.9] tabular-nums">
          <span className="sr-only">Current risk </span>
          {formatRisk(risk)}
        </span>
        <StatusBadge status={status} className="mb-1" />
      </div>

      <div className="relative mt-4" style={{ height: CHART_HEIGHT }}>
        <div
          className="pointer-events-none absolute inset-x-0 border-t border-dashed"
          style={{ bottom: `${ACT_MIN * 100}%`, borderColor: 'rgb(255 106 61 / 0.7)' }}
          aria-hidden="true"
        />
        <div className="absolute inset-0 flex items-end gap-[3px]" role="img" aria-label={chartSummary(bars)}>
          {bars.map((value, k) => (
            <span key={k} className="relative block h-full flex-1">
              <span
                className="absolute inset-x-0 bottom-0 block origin-bottom rounded-[1px] transition-transform duration-150 ease-linear"
                style={{
                  height: '100%',
                  transform: `scaleY(${Math.max(value, 0.03)})`,
                  background: STATUS_COLOR[statusOf(value)],
                  opacity: 1 - (k / (bars.length - 1)) * 0.45,
                }}
              />
            </span>
          ))}
        </div>
      </div>
      <div className="mono mt-2 flex justify-between !text-[11px] text-muted" aria-hidden="true">
        {AXIS.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
      <p className="mono mt-2 !text-[11px] text-faint max-[1199px]:min-[901px]:sr-only">
        <span className="text-flare">- - -</span> act threshold {ACT_MIN.toFixed(2)}
      </p>
    </section>
  );
}
