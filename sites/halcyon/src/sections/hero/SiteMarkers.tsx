import type { CSSProperties } from 'react';
import { useFieldTime } from '../../components/clock.ts';
import { useMediaQuery } from '../../components/hooks.ts';
import { STATUS_COLOR, formatRisk } from '../../components/Status.tsx';
import { statusOf } from '../../lib/field.ts';
import { HERO_SITES, siteLabel, siteRisk } from '../../lib/sites.ts';
import type { Site } from '../../lib/sites.ts';

/** Tags that would run off the right edge sit on the left of their dot. */
const TAG_ON_LEFT = new Set(['02']);
const RING_STAGGER = [0, 0.7, 1.4, 2.0];
/** Matches the `min-[901px]` breakpoint the list is shown at. */
const WIDE_QUERY = '(min-width: 901px)';

function Marker({ site, index, t }: { site: Site; index: number; t: number }) {
  const risk = siteRisk(site, t);
  const status = statusOf(risk);
  const onLeft = TAG_ON_LEFT.has(site.id);
  const style = {
    left: `${site.fx * 100}%`,
    top: `${site.fy * 100}%`,
    '--c': STATUS_COLOR[status],
    '--d': RING_STAGGER[index] ?? 0,
  } as CSSProperties;

  return (
    <li className="absolute z-10" style={style}>
      <span
        className="marker-ring absolute -left-[13px] -top-[13px] block h-[26px] w-[26px] rounded-full border-[1.5px]"
        style={{ borderColor: 'var(--c)' }}
        aria-hidden="true"
      />
      <span
        className="absolute -left-1.5 -top-1.5 block h-3 w-3 rounded-full bg-white"
        style={{ boxShadow: '0 0 0 3px rgb(255 255 255 / 0.18), 0 0 14px rgb(255 255 255 / 0.7)' }}
        aria-hidden="true"
      />
      <span
        className={`glass absolute top-1/2 -translate-y-1/2 whitespace-nowrap rounded-[10px] px-3 py-2 ${onLeft ? 'right-5 text-right' : 'left-5'}`}
      >
        <span className="block text-[12.5px] font-medium leading-tight">{siteLabel(site)}</span>
        <span className="mono mt-1 block !text-[11px] text-muted">
          Risk <span className="tabular-nums">{formatRisk(risk)}</span> ·{' '}
          <span className="tone" data-status={status}>
            {status}
          </span>
        </span>
      </span>
    </li>
  );
}

export function SiteMarkers({ active }: { active: boolean }) {
  // The markers are only drawn from 901 px up; below that they stay off the clock as well.
  const wide = useMediaQuery(WIDE_QUERY);
  const t = useFieldTime(active && wide);
  return (
    <ul aria-label="Monitored sites" className="absolute inset-0 z-10 m-0 hidden list-none p-0 min-[901px]:block">
      {HERO_SITES.map((site, index) => (
        <Marker key={site.id} site={site} index={index} t={t} />
      ))}
    </ul>
  );
}
