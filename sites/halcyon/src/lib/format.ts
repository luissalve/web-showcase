export function leadLabel(minutes: number): string {
  const total = Math.max(0, Math.round(minutes));
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

export function minutesToClock(minutes: number): string {
  const day = 24 * 60;
  const wrapped = ((Math.round(minutes) % day) + day) % day;
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * A risk score to two decimals, truncated rather than rounded, so 0.699 never reads as 0.70 next to a WATCH badge.
 */
export function formatRisk(value: number): string {
  return (Math.floor(value * 100 + 1e-9) / 100).toFixed(2);
}
