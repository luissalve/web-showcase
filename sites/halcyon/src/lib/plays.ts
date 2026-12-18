import { fieldAt, PERIOD } from './field.ts';

/** Half an hour of forecast per bar: 48 h is one period, so 96 bars make a period and 24 bars a 12 h window. */
export const BAR_MINUTES = 30;
export const TIMELINE_BARS = 24;
const BARS_PER_PERIOD = 96;
const DAY_START_HOURS = 6;
const MINUTES_PER_DAY = 24 * 60;

/** One scenario: a place on the field, a frozen moment, and the two levels that mark "alert" and "weather arrives". */
export interface PlayDef {
  readonly verb: string;
  readonly fx: number;
  readonly fy: number;
  /** Field time of the first bar, in seconds. */
  readonly t0: number;
  readonly alertLevel: number;
  readonly arriveLevel: number;
}

export const PLAYS: readonly PlayDef[] = [
  { verb: 'Reroute', fx: 0.86, fy: 0.22, t0: 2.1875, alertLevel: 0.45, arriveLevel: 0.7 },
  { verb: 'Restock', fx: 0.6, fy: 0.6, t0: 9.375, alertLevel: 0.3, arriveLevel: 0.45 },
  { verb: 'Close early', fx: 0.8, fy: 0.3, t0: 3.125, alertLevel: 0.6, arriveLevel: 0.7 },
];

export interface Timeline {
  readonly bars: readonly number[];
  readonly alertIndex: number;
  readonly arriveIndex: number;
  readonly leadMinutes: number;
  /** Clock time of the alert and of the arrival, in minutes since midnight. */
  readonly alertAt: number;
  readonly arriveAt: number;
  /** Clock time of the first bar. */
  readonly startAt: number;
}

function clockMinutes(t: number): number {
  const hours = DAY_START_HOURS + (t / PERIOD) * 48;
  return Math.round(((hours * 60) % MINUTES_PER_DAY + MINUTES_PER_DAY) % MINUTES_PER_DAY);
}

/**
 * The 24 bars of one play, with the alert and arrival found where the bars first cross the two levels.
 * A play the field never carries to both levels inside the window has no story to tell, so it is refused.
 */
export function buildTimeline(play: PlayDef): Timeline {
  const at = (k: number) => play.t0 + (k * PERIOD) / BARS_PER_PERIOD;
  const bars = Array.from({ length: TIMELINE_BARS }, (_, k) => fieldAt(play.fx, play.fy, at(k)));
  const alertIndex = bars.findIndex((value) => value >= play.alertLevel);
  const arriveIndex = bars.findIndex((value) => value >= play.arriveLevel);
  if (alertIndex < 0 || arriveIndex < 0) {
    throw new RangeError(`"${play.verb}" never reaches its alert and arrival levels in ${TIMELINE_BARS} bars`);
  }
  return {
    bars,
    alertIndex,
    arriveIndex,
    leadMinutes: (arriveIndex - alertIndex) * BAR_MINUTES,
    alertAt: clockMinutes(at(alertIndex)),
    arriveAt: clockMinutes(at(arriveIndex)),
    startAt: clockMinutes(at(0)),
  };
}
