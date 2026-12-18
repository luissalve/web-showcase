function minimumRun(duration: number): number {
  return Math.max(1, Math.floor(duration));
}

/** Start and length of every run of samples at or above the threshold. */
function runs(series: readonly number[], threshold: number): { start: number; length: number }[] {
  const found: { start: number; length: number }[] = [];
  let start = -1;
  for (let h = 0; h <= series.length; h += 1) {
    const met = h < series.length && series[h] >= threshold;
    if (met && start < 0) start = h;
    if (!met && start >= 0) {
      found.push({ start, length: h - start });
      start = -1;
    }
  }
  return found;
}

/** Hours that sit inside a run of at least `duration` hourly samples at or above the threshold. */
export function triggeredHours(series: readonly number[], threshold: number, duration: number): number {
  const need = minimumRun(duration);
  return runs(series, threshold)
    .filter((run) => run.length >= need)
    .reduce((total, run) => total + run.length, 0);
}

/** The hour (0 = now) at which the rule would first fire, or null if it never does. */
export function firstTriggerHour(series: readonly number[], threshold: number, duration: number): number | null {
  const need = minimumRun(duration);
  const first = runs(series, threshold).find((run) => run.length >= need);
  return first ? first.start + need - 1 : null;
}

export type HourKind = 'fires' | 'above' | 'below';

/** Marks each hour as part of a qualifying run, at or above the threshold but in too short a run, or below it. */
export function hourKinds(series: readonly number[], threshold: number, duration: number): HourKind[] {
  const need = minimumRun(duration);
  const kinds: HourKind[] = series.map((value) => (value >= threshold ? 'above' : 'below'));
  for (const run of runs(series, threshold)) {
    if (run.length >= need) kinds.fill('fires', run.start, run.start + run.length);
  }
  return kinds;
}

export function describeRule(siteName: string, threshold: number, duration: number): string {
  return `Notify dispatch when ${siteName} stays at or above ${threshold.toFixed(2)} for ${duration} h`;
}
