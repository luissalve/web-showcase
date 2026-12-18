import { PERIOD, fieldAt } from './field.ts';
import type { Site } from './sites.ts';

export const BAR_COUNT = 24;
export const HOURS_PER_PERIOD = 48;

/** The 24 forecast bars for a site: bar k is the field at t + k * PERIOD / 24 (two hours per bar). */
export function forecastBars(site: Site, t: number): number[] {
  const bars: number[] = [];
  for (let k = 0; k < BAR_COUNT; k += 1) bars.push(fieldAt(site.fx, site.fy, t + (k * PERIOD) / BAR_COUNT));
  return bars;
}

/** `count` samples of the field at one world point, `stepHours` apart, starting now. 48 h is one period. */
export function hourlySeries(fx: number, fy: number, t: number, count: number, stepHours = 1): number[] {
  const series: number[] = [];
  for (let h = 0; h < count; h += 1) {
    series.push(fieldAt(fx, fy, t + (h * stepHours * PERIOD) / HOURS_PER_PERIOD));
  }
  return series;
}
