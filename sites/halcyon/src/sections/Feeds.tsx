import { useRef } from 'react';
import type { ReactNode } from 'react';
import { useFieldTime } from '../components/clock.ts';
import { useOnScreen } from '../components/hooks.ts';
import { Eyebrow } from '../components/Eyebrow.tsx';
import { Reveal } from '../components/Reveal.tsx';
import { STATUS_COLOR, StatusBadge, formatRisk } from '../components/Status.tsx';
import { ACT_MIN, LOW_MAX, SECONDS_PER_HOUR, fieldAt, statusOf } from '../lib/field.ts';
import { WATCHED_SITE, siteLabel, siteRisk } from '../lib/sites.ts';
import { RadarDiagram, StationDiagram, SwathDiagram } from './feeds/FeedDiagrams.tsx';

interface Feed {
  name: string;
  cadence: string;
  caption: string;
  diagram: ReactNode;
}

const FEEDS: readonly Feed[] = [
  {
    name: 'Satellite',
    cadence: 'every 10 min',
    caption: 'Cloud-top temperature and moisture along each pass, regridded to 250 m around your sites.',
    diagram: <SwathDiagram />,
  },
  {
    name: 'Radar',
    cadence: 'every 5 min',
    caption: 'Rain and hail returns from the nearest sweeps, corrected for beam height over your yard.',
    diagram: <RadarDiagram />,
  },
  {
    name: 'Stations',
    cadence: 'every 60 s',
    caption: 'Wind, pressure and surface temperature from public and partner stations within 40 km.',
    diagram: <StationDiagram />,
  },
];

// Where the three converging traces start and end, in the SVG's own 120 x 300 box.
const TRACE_Y = [50, 150, 250] as const;
const TRACE_END = 150;
const HISTORY_STEPS = 24;
const HISTORY_SPAN_HOURS = 12;

function Traces() {
  return (
    <svg
      viewBox="0 0 120 300"
      preserveAspectRatio="none"
      className="hidden h-full w-full min-[1000px]:block"
      aria-hidden="true"
    >
      {TRACE_Y.map((y) => {
        const d = `M0 ${y} C 60 ${y}, 60 ${TRACE_END}, 120 ${TRACE_END}`;
        return (
          <g key={y}>
            <path d={d} fill="none" stroke="rgb(150 214 230 / 0.45)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            <path
              d={d}
              fill="none"
              stroke="#96d6e6"
              strokeWidth="3"
              strokeDasharray="2 22"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              style={{ animation: 'dash-flow 1.5s linear infinite' }}
            />
          </g>
        );
      })}
    </svg>
  );
}

/** A hairline frame with corner ticks: the shared look of the three feed instruments. */
function InstrumentFrame({ children }: { children: ReactNode }) {
  return (
    <div className="relative border border-line bg-night/50 p-2">
      {['left-[-1px] top-[-1px] border-l border-t', 'right-[-1px] top-[-1px] border-r border-t', 'bottom-[-1px] left-[-1px] border-b border-l', 'bottom-[-1px] right-[-1px] border-b border-r'].map((place) => (
        <span key={place} className={`absolute h-2 w-2 border-ice ${place}`} aria-hidden="true" />
      ))}
      {children}
    </div>
  );
}

/** On narrow screens the three feeds meet the score in a short vertical merge instead of the side traces. */
function Merge() {
  return (
    <svg viewBox="0 0 120 48" className="mx-auto -my-4 h-12 w-[120px] min-[1000px]:hidden" aria-hidden="true">
      {[10, 60, 110].map((x) => (
        <path key={x} d={`M${x} 0 C ${x} 24, 60 20, 60 48`} fill="none" stroke="rgb(150 214 230 / 0.45)" strokeWidth="1.5" />
      ))}
    </svg>
  );
}

function ScoreReadout({ active }: { active: boolean }) {
  const t = useFieldTime(active);
  const risk = siteRisk(WATCHED_SITE, t);
  const status = statusOf(risk);
  const markerBottom = `${risk * 100}%`;
  const history = Array.from({ length: HISTORY_STEPS }, (_, k) => {
    const hoursAgo = HISTORY_SPAN_HOURS - (k * HISTORY_SPAN_HOURS) / (HISTORY_STEPS - 1);
    return fieldAt(WATCHED_SITE.fx, WATCHED_SITE.fy, t - hoursAgo * SECONDS_PER_HOUR);
  });

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-line bg-night p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="mono text-muted">{siteLabel(WATCHED_SITE)}</p>
          <p className="mt-5 font-serif text-[clamp(88px,9vw,132px)] leading-[0.82] tabular-nums">
            <span className="sr-only">Current risk </span>
            {formatRisk(risk)}
          </p>
          <StatusBadge status={status} className="mt-5" />
        </div>
        <div className="relative h-[210px] w-[74px] shrink-0" aria-hidden="true">
          {(
            [
              ['ACT', 1 - ACT_MIN, 0],
              ['WATCH', ACT_MIN - LOW_MAX, 1 - ACT_MIN],
              ['LOW', LOW_MAX, 1 - LOW_MAX],
            ] as const
          ).map(([label, size, from]) => (
            <div key={label} className="absolute inset-x-0" style={{ top: `${from * 100}%`, height: `${size * 100}%` }}>
              <div className="absolute inset-y-px left-3 w-[3px] rounded-full" style={{ background: STATUS_COLOR[label], opacity: 0.85 }} />
              <span className="mono absolute left-8 top-1/2 -translate-y-1/2 !text-[11px] text-muted">{label}</span>
            </div>
          ))}
          <span
            className="absolute left-[2px] h-[18px] w-[18px] rounded-full border-2 border-ink bg-night transition-[bottom] duration-150 ease-linear"
            style={{ bottom: `calc(${markerBottom} - 9px)` }}
          />
        </div>
      </div>
      <div className="mt-8">
        <p className="mono mb-2 flex justify-between text-muted">
          <span>Last 12 h</span>
          <span>Now</span>
        </p>
        <div
          className="flex h-14 items-end gap-[3px]"
          role="img"
          aria-label={`Score over the last twelve hours: ${formatRisk(history[0])} then, ${formatRisk(risk)} now, peak ${formatRisk(Math.max(...history))}.`}
        >
          {history.map((value, k) => (
            <span key={k} className="block h-full flex-1 self-stretch">
              <span className="block h-full origin-bottom rounded-[1px]" style={{ transform: `scaleY(${Math.max(value, 0.03)})`, background: STATUS_COLOR[statusOf(value)], opacity: 0.45 + (k / HISTORY_STEPS) * 0.55 }} />
            </span>
          ))}
        </div>
      </div>
      <p className="mt-6 text-[13.5px] leading-relaxed text-muted">
        One number per site, per hour. It is the same value the map and the forecast read.
      </p>
    </div>
  );
}

export function Feeds() {
  const ref = useRef<HTMLElement>(null);
  const active = useOnScreen(ref);

  return (
    <section id="feeds" ref={ref} className="relative bg-lifted py-16 min-[901px]:py-24" aria-labelledby="feeds-title">
      <div className="shell">
        <Reveal className="grid gap-6 min-[901px]:grid-cols-[1.1fr_1fr] min-[901px]:items-end min-[901px]:gap-16">
          <div>
          <Eyebrow index="01" label="Three feeds" />
          <h2 id="feeds-title" className="mt-5 text-[clamp(44px,5.2vw,76px)] leading-[0.98]">
            Three feeds,
            <br />
            <em className="text-accent">one score.</em>
          </h2>
          </div>
          <p className="max-w-[480px] text-[17px] leading-relaxed text-muted">
            Each feed is good at one thing and late at another. Halcyon aligns them to your sites, weights them by how
            fresh they are, and writes a single number an on-call engineer can read in a second.
          </p>
        </Reveal>

        <Reveal delay={0.1} className="mt-16 grid gap-10 min-[1000px]:grid-cols-[minmax(0,1fr)_110px_340px] min-[1000px]:gap-0">
          <ol className="m-0 list-none p-0">
            {FEEDS.map((feed) => (
              <li
                key={feed.name}
                className="grid gap-5 border-t border-line py-6 min-[640px]:grid-cols-[280px_1fr] min-[640px]:items-center min-[640px]:gap-8 min-[1000px]:h-[172px] min-[1000px]:py-0"
              >
                <InstrumentFrame>{feed.diagram}</InstrumentFrame>
                <div>
                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <h3 className="text-[34px] leading-none">{feed.name}</h3>
                    <span className="mono text-ice">{feed.cadence}</span>
                  </div>
                  <p className="mt-3 max-w-[440px] text-[14.5px] leading-relaxed text-muted">{feed.caption}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="relative hidden min-[1000px]:block min-[1000px]:h-[516px]">
            <Traces />
          </div>
          <Merge />
          <div className="min-[1000px]:h-[516px]">
            <ScoreReadout active={active} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
