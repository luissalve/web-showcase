import { mixHex } from './colour.ts';

/** One 10:30 roast on the house drum. Times are seconds, temperatures are bean temperature in °C. */
export const ROAST_DURATION = 630;
export const TURNING_POINT = 60;
export const DRYING_END = 240;
export const FIRST_CRACK_START = 470;
export const FIRST_CRACK_END = 520;

const CURVE: readonly (readonly [number, number])[] = [
  [0, 200],
  [20, 140],
  [40, 102],
  [TURNING_POINT, 88],
  [120, 108],
  [180, 129],
  [DRYING_END, 148],
  [300, 165],
  [360, 179],
  [420, 190],
  [FIRST_CRACK_START, 196],
  [FIRST_CRACK_END, 200],
  [570, 204],
  [ROAST_DURATION, 209],
];

/** Fritsch-Carlson tangents: the interpolant is monotone between points and flat at the turning point. */
function tangents(points: readonly (readonly [number, number])[]): readonly number[] {
  const n = points.length;
  const slopes = points.slice(1).map(([x1, y1], i) => (y1 - points[i][1]) / (x1 - points[i][0]));
  const m = points.map((_, i) => {
    if (i === 0) return slopes[0];
    if (i === n - 1) return slopes[n - 2];
    return slopes[i - 1] * slopes[i] <= 0 ? 0 : (slopes[i - 1] + slopes[i]) / 2;
  });
  slopes.forEach((slope, i) => {
    if (slope === 0) {
      m[i] = 0;
      m[i + 1] = 0;
      return;
    }
    const a = m[i] / slope;
    const b = m[i + 1] / slope;
    const h = Math.hypot(a, b);
    if (h > 3) {
      m[i] = (3 * a * slope) / h;
      m[i + 1] = (3 * b * slope) / h;
    }
  });
  return m;
}

const TANGENTS = tangents(CURVE);

function segmentAt(t: number): number {
  for (let i = 0; i < CURVE.length - 1; i += 1) {
    if (t <= CURVE[i + 1][0]) return i;
  }
  return CURVE.length - 2;
}

function clampTime(t: number): number {
  return Math.min(ROAST_DURATION, Math.max(0, t));
}

export function temperatureAt(seconds: number): number {
  const t = clampTime(seconds);
  const i = segmentAt(t);
  const [x0, y0] = CURVE[i];
  const [x1, y1] = CURVE[i + 1];
  const h = x1 - x0;
  const s = (t - x0) / h;
  const s2 = s * s;
  const s3 = s2 * s;
  return (
    (2 * s3 - 3 * s2 + 1) * y0 +
    (s3 - 2 * s2 + s) * h * TANGENTS[i] +
    (-2 * s3 + 3 * s2) * y1 +
    (s3 - s2) * h * TANGENTS[i + 1]
  );
}

/** Rate of rise in °C per minute, from the analytic slope of the curve. */
export function rateOfRise(seconds: number): number {
  const t = clampTime(seconds);
  const i = segmentAt(t);
  const [x0, y0] = CURVE[i];
  const [x1, y1] = CURVE[i + 1];
  const h = x1 - x0;
  const s = (t - x0) / h;
  const s2 = s * s;
  const perSecond =
    ((6 * s2 - 6 * s) * y0) / h +
    (3 * s2 - 4 * s + 1) * TANGENTS[i] +
    ((-6 * s2 + 6 * s) * y1) / h +
    (3 * s2 - 2 * s) * TANGENTS[i + 1];
  return perSecond * 60;
}

export function curvePoints(step = 5): readonly (readonly [number, number])[] {
  const points: (readonly [number, number])[] = [];
  for (let t = 0; t < ROAST_DURATION; t += step) points.push([t, temperatureAt(t)]);
  points.push([ROAST_DURATION, temperatureAt(ROAST_DURATION)]);
  return points;
}

export type PhaseId = 'drying' | 'maillard' | 'first-crack' | 'development';

export interface Phase {
  readonly id: PhaseId;
  readonly label: string;
  readonly start: number;
  readonly end: number;
  readonly note: string;
}

export const PHASES: readonly Phase[] = [
  {
    id: 'drying',
    label: 'Drying',
    start: 0,
    end: DRYING_END,
    note: 'The bean is still green and smells of hay. The drum is driving moisture out before anything can brown.',
  },
  {
    id: 'maillard',
    label: 'Maillard',
    start: DRYING_END,
    end: FIRST_CRACK_START,
    note: 'Sugars and amino acids start to brown and the smell turns to toast and bread crust. This is where body is built.',
  },
  {
    id: 'first-crack',
    label: 'First crack',
    start: FIRST_CRACK_START,
    end: FIRST_CRACK_END,
    note: 'Steam splits the bean with an audible crack. Heat is dropped now, or the roast runs away.',
  },
  {
    id: 'development',
    label: 'Development',
    start: FIRST_CRACK_END,
    end: ROAST_DURATION,
    note: 'Acidity softens and sweetness rounds out. Ninety more seconds here is the difference between plum and toast.',
  },
];

export function phaseAt(seconds: number): Phase {
  const t = clampTime(seconds);
  return PHASES.find((phase) => t >= phase.start && t < phase.end) ?? PHASES[PHASES.length - 1];
}

const BEAN_STOPS: readonly (readonly [number, string])[] = [
  [0, '#7C9A4B'],
  [150, '#9BAA4E'],
  [DRYING_END, '#D2B65A'],
  [330, '#C98F4A'],
  [420, '#A06533'],
  [FIRST_CRACK_START, '#8A5428'],
  [FIRST_CRACK_END, '#6A3A1D'],
  [580, '#4B2815'],
  [ROAST_DURATION, '#331B0E'],
];

export function beanColour(seconds: number): string {
  const t = clampTime(seconds);
  for (let i = 0; i < BEAN_STOPS.length - 1; i += 1) {
    const [t0, c0] = BEAN_STOPS[i];
    const [t1, c1] = BEAN_STOPS[i + 1];
    if (t <= t1) return mixHex(c0, c1, (t - t0) / (t1 - t0));
  }
  return BEAN_STOPS[BEAN_STOPS.length - 1][1];
}

export function formatClock(seconds: number): string {
  const whole = Math.floor(clampTime(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}
