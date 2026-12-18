// The one field every number on the page is read from.
// Coordinates are fractions of a fixed world (fx across, fy down). The world is WORLD_ASPECT wide for every unit of
// height, so distances are measured in "H units" and circles stay round on any canvas that shows the world.

export const PERIOD = 12.5;
export const WORLD_ASPECT = 1.6;
export const LO = -1.15;
export const HI = 1.95;
export const LOW_MAX = 0.45;
export const ACT_MIN = 0.7;

export type Status = 'LOW' | 'WATCH' | 'ACT';

type WaveSpec = readonly [angle: number, k: number, amp: number, n: number, phase: number];

const WAVE_SPECS: readonly WaveSpec[] = [
  [0.4, 1.9, 0.55, 1, 0.3],
  [2.2, 1.4, 0.32, -1, 1.7],
  [4.1, 2.6, 0.26, 2, 4.2],
  [5.3, 1.1, 0.38, 1, 2.6],
  [1.2, 3.3, 0.18, -2, 5.1],
  [3.3, 2.2, 0.24, -1, 0.9],
  [0.9, 4.4, 0.12, 1, 3.7],
];

interface Wave {
  readonly kx: number;
  readonly ky: number;
  readonly amp: number;
  readonly n: number;
  readonly phase: number;
}

const WAVES: readonly Wave[] = WAVE_SPECS.map(([angle, k, amp, n, phase]) => ({
  kx: Math.cos(angle) * k * Math.PI,
  ky: Math.sin(angle) * k * Math.PI,
  amp,
  n,
  phase,
}));

interface Cell {
  readonly x: number;
  readonly y: number;
  readonly rx: number;
  readonly ry: number;
  readonly m: number;
  readonly psi: number;
  readonly amp: number;
  readonly sigma: number;
}

const CELLS: readonly Cell[] = [
  { x: 0.78, y: 0.42, rx: 0.07, ry: 0.1, m: 1, psi: 0.4, amp: 1.25, sigma: 0.24 },
  { x: 0.62, y: 0.72, rx: 0.06, ry: 0.06, m: -1, psi: 2.1, amp: -0.8, sigma: 0.26 },
  { x: 0.9, y: 0.2, rx: 0.04, ry: 0.06, m: 2, psi: 3.4, amp: 0.7, sigma: 0.13 },
  { x: 0.55, y: 0.25, rx: 0.05, ry: 0.04, m: 1, psi: 5.2, amp: 0.45, sigma: 0.16 },
];

const TWO_PI = Math.PI * 2;

export function phaseAt(t: number): number {
  return (TWO_PI * t) / PERIOD;
}

export function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

export function normalise(raw: number): number {
  return clamp01((raw - LO) / (HI - LO));
}

export function statusOf(value: number): Status {
  if (value >= ACT_MIN) return 'ACT';
  if (value >= LOW_MAX) return 'WATCH';
  return 'LOW';
}

export type Sampler = (fx: number, fy: number) => number;

/** Builds a sampler for one instant: the per-frame work (phases, cell centres) is done once. */
export function makeRawSampler(t: number): Sampler {
  const phase = phaseAt(t);
  const wavePhase = WAVES.map((wave) => wave.n * phase + wave.phase);
  const cellX = CELLS.map((cell) => (cell.x + cell.rx * Math.cos(cell.m * phase + cell.psi)) * WORLD_ASPECT);
  const cellY = CELLS.map((cell) => cell.y + cell.ry * Math.sin(cell.m * phase + cell.psi));
  const invSigma2 = CELLS.map((cell) => 1 / (cell.sigma * cell.sigma));

  return (fx, fy) => {
    const u = fx * WORLD_ASPECT;
    let sum = 0;
    for (let i = 0; i < WAVES.length; i += 1) {
      const wave = WAVES[i];
      sum += wave.amp * Math.sin(wave.kx * u + wave.ky * fy + wavePhase[i]);
    }
    for (let i = 0; i < CELLS.length; i += 1) {
      const dx = u - cellX[i];
      const dy = fy - cellY[i];
      sum += CELLS[i].amp * Math.exp(-(dx * dx + dy * dy) * invSigma2[i]);
    }
    return sum;
  };
}

/** The normalised, clamped field at one instant. */
export function makeSampler(t: number): Sampler {
  const raw = makeRawSampler(t);
  return (fx, fy) => normalise(raw(fx, fy));
}

export function rawField(fx: number, fy: number, t: number): number {
  return makeRawSampler(t)(fx, fy);
}

/** Normalised field value in 0..1 at world position (fx, fy) and time t seconds. */
export function fieldAt(fx: number, fy: number, t: number): number {
  return normalise(rawField(fx, fy, t));
}

/** Seconds of field time that one hour of forecast takes: 48 h is one period. */
export const SECONDS_PER_HOUR = PERIOD / 48;
