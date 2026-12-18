export interface DayHours {
  readonly name: string;
  readonly short: string;
  /** Minutes after midnight, or null when the bar is closed all day. */
  readonly open: number | null;
  readonly close: number | null;
}

const hm = (hours: number, minutes = 0) => hours * 60 + minutes;

/** Monday first. The roastery is quiet on Mondays. */
export const WEEK: readonly DayHours[] = [
  { name: 'Monday', short: 'Mon', open: null, close: null },
  { name: 'Tuesday', short: 'Tue', open: hm(7), close: hm(18) },
  { name: 'Wednesday', short: 'Wed', open: hm(7), close: hm(18) },
  { name: 'Thursday', short: 'Thu', open: hm(7), close: hm(18) },
  { name: 'Friday', short: 'Fri', open: hm(7), close: hm(18) },
  { name: 'Saturday', short: 'Sat', open: hm(8), close: hm(17) },
  { name: 'Sunday', short: 'Sun', open: hm(8), close: hm(14) },
];

export interface OpenStatus {
  readonly open: boolean;
  readonly label: string;
  /** Index into WEEK, Monday = 0. */
  readonly todayIndex: number;
}

export function formatTime(minutes: number): string {
  const h = String(Math.floor(minutes / 60)).padStart(2, '0');
  const m = String(minutes % 60).padStart(2, '0');
  return `${h}:${m}`;
}

/** Monday-first index from a JS weekday (Sunday = 0). */
function weekIndex(date: Date): number {
  return (date.getDay() + 6) % 7;
}

/** Open or closed at `date` in the visitor's local time, and when the bar opens next. */
export function openStatus(date: Date): OpenStatus {
  const todayIndex = weekIndex(date);
  const now = date.getHours() * 60 + date.getMinutes();
  const today = WEEK[todayIndex];

  if (today.open !== null && today.close !== null) {
    if (now >= today.open && now < today.close) {
      return { open: true, label: `Open now, until ${formatTime(today.close)}`, todayIndex };
    }
    if (now < today.open) {
      return { open: false, label: `Closed, opens today at ${formatTime(today.open)}`, todayIndex };
    }
  }

  for (let ahead = 1; ahead <= WEEK.length; ahead += 1) {
    const next = WEEK[(todayIndex + ahead) % WEEK.length];
    if (next.open !== null) {
      return { open: false, label: `Closed, opens ${next.name} at ${formatTime(next.open)}`, todayIndex };
    }
  }
  return { open: false, label: 'Closed', todayIndex };
}
