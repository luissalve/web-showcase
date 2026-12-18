import { useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { fieldNow, useFieldTime, useReducedMotion } from '../../components/clock.ts';
import { StatusBadge, formatRisk } from '../../components/Status.tsx';
import { PERIOD, SECONDS_PER_HOUR } from '../../lib/field.ts';
import { statusEvents } from '../../lib/events.ts';
import type { StatusEvent } from '../../lib/events.ts';
import { HERO_SITES, siteLabel } from '../../lib/sites.ts';
import AnimatedList from '../../reactbits/AnimatedList.tsx';
import type { AnimatedListEntry } from '../../reactbits/AnimatedList.tsx';

const KEEP = 14;

// Re-themes the copied list to the page: hairline tiles on the band, no frame, no raised look.
const LIST_THEME = {
  '--al-tile': 'rgb(5 8 15 / 0.62)',
  '--al-tile-edge': 'rgb(234 240 250 / 0.14)',
  '--al-tile-highlight': 'transparent',
  '--al-tile-shadow': 'none',
  '--al-ink': '#eaf0fa',
  '--al-muted': 'rgb(234 240 250 / 0.68)',
  '--al-hover': 'none',
  '--al-press': 'none',
  '--al-active': 'none',
} as CSSProperties;

const SITES_BY_ID = new Map(HERO_SITES.map((site) => [site.id, site]));

function newestFirst(events: readonly StatusEvent[]): StatusEvent[] {
  return [...events].sort((a, b) => b.t - a.t).slice(0, KEEP);
}

/** Status changes of the four sites, read from the field: a recent past to start with, then live. */
function useAlertFeed(active: boolean): StatusEvent[] {
  const t = useFieldTime(active);
  const [events, setEvents] = useState<StatusEvent[]>(() => {
    const now = fieldNow();
    return newestFirst(statusEvents(HERO_SITES, now - PERIOD, now));
  });
  const last = useRef(fieldNow());

  useEffect(() => {
    if (!active || t <= last.current) return;
    // Back from a long spell off screen, only the last period can still be in the list, so only that is scanned.
    const fresh = statusEvents(HERO_SITES, Math.max(last.current, t - PERIOD), t);
    last.current = t;
    if (fresh.length > 0) setEvents((previous) => newestFirst([...fresh, ...previous]));
  }, [t, active]);

  return events;
}

/** How long ago the field made this change, in its own hours. */
function ageLabel(now: number, event: StatusEvent): string {
  const hours = Math.max(0, (now - event.t) / SECONDS_PER_HOUR);
  return hours < 1 ? 'now' : `${Math.round(hours)} h ago`;
}

function Row({ event, now }: { event: StatusEvent; now: number }) {
  const site = SITES_BY_ID.get(event.siteId);
  return (
    <div className="flex w-full items-center gap-3 py-0.5 text-left">
      <span className={`mono w-[68px] shrink-0 whitespace-nowrap ${now - event.t < SECONDS_PER_HOUR ? 'text-accent' : 'text-muted'}`}>{ageLabel(now, event)}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[14px] font-medium">{site ? siteLabel(site) : event.siteId}</span>
        <span className="mono mt-0.5 flex items-center gap-1.5 !text-[11px] text-muted">
          <span className="tone" data-status={event.from}>{event.from}</span>
          <span aria-hidden="true">→</span>
          <span className="tone" data-status={event.to}>{event.to}</span>
        </span>
      </span>
      <span className="font-serif text-[26px] leading-none tabular-nums">{formatRisk(event.value)}</span>
      <StatusBadge status={event.to} className="hidden min-[480px]:inline-flex" />
    </div>
  );
}

export function AlertFeed({ active }: { active: boolean }) {
  const events = useAlertFeed(active);
  const now = useFieldTime(active);
  // With motion reduced the field holds one frame, so no new change can arrive and the list is not live.
  const paused = useReducedMotion();
  const items = useMemo<AnimatedListEntry[]>(() => events.map((event) => ({ id: event.id, title: event.id })), [events]);
  const byId = useMemo(() => new Map(events.map((event) => [event.id, event])), [events]);

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-serif text-[28px] leading-none">Status changes</h3>
        <span className="mono flex items-center gap-2 text-muted">
          <span className={`h-1.5 w-1.5 rounded-full ${paused ? 'border border-muted' : 'bg-ink'}`} aria-hidden="true" />
          {paused ? 'Paused' : 'Live'}
        </span>
      </div>
      <AnimatedList
        items={items}
        renderItem={(item) => {
          const event = typeof item === 'object' ? byId.get(String(item.id)) : undefined;
          return event ? <Row event={event} now={now} /> : null;
        }}
        animation="fade"
        selectOnHover={false}
        enableArrowNavigation={false}
        initialSelectedIndex={-1}
        frame={false}
        displayScrollbar={false}
        showGradients
        fadeSize={36}
        radius={10}
        gap={6}
        width="100%"
        maxHeight={452}
        stagger={0.04}
        style={LIST_THEME}
      />
    </div>
  );
}
