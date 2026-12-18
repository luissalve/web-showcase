import { statusOf } from './field.ts';
import type { Status } from './field.ts';
import { siteRisk } from './sites.ts';
import type { Site } from './sites.ts';

export interface StatusEvent {
  readonly id: string;
  readonly siteId: string;
  readonly from: Status;
  readonly to: Status;
  /** Field value at the moment the new status was first seen. */
  readonly value: number;
  /** Field time in seconds. */
  readonly t: number;
}

const STEP = 0.0625;

/**
 * Status changes of each site between t0 and t1, found by sampling the field every STEP seconds.
 * Sampling lands on the same grid whatever the window, so two adjacent windows give the same events as one.
 */
export function statusEvents(sites: readonly Site[], t0: number, t1: number): StatusEvent[] {
  if (!(t1 > t0)) return [];
  const first = Math.ceil(t0 / STEP);
  const last = Math.ceil(t1 / STEP) - 1;
  const found: StatusEvent[] = [];
  for (const site of sites) {
    let current = statusOf(siteRisk(site, first * STEP - STEP));
    for (let k = first; k <= last; k += 1) {
      const t = k * STEP;
      const value = siteRisk(site, t);
      const status = statusOf(value);
      if (status !== current) {
        found.push({ id: `${site.id}@${k}`, siteId: site.id, from: current, to: status, value, t });
        current = status;
      }
    }
  }
  return found.sort((a, b) => a.t - b.t || a.siteId.localeCompare(b.siteId));
}
