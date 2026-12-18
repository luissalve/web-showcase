import { seeded } from './kit.tsx';

interface RosettaProps {
  readonly size: number;
  readonly cream: string;
  readonly shade: string;
  readonly leaves?: number;
  readonly seed?: number;
  readonly lean?: number;
  readonly stemWidth?: number;
  /** Rotation of the whole pour, in degrees. */
  readonly turn?: number;
}

const f = (n: number) => n.toFixed(1);

/** One chevron band: it tapers to a point at both ends and is thickest at the stem. */
function chevron(x: number, y: number, w: number, arch: number, drop: number, thick: number): string {
  const a = f(y - arch);
  const side = w * 0.55;
  return `M${f(x - w)} ${f(y + drop)}Q${f(x - side)} ${f(y - arch * 0.95)} ${f(x)} ${a}Q${f(x + side)} ${f(y - arch * 0.95)} ${f(x + w)} ${f(y + drop)}Q${f(x + side)} ${f(y - arch * 0.95 + thick)} ${f(x)} ${f(y - arch + thick)}Q${f(x - side)} ${f(y - arch * 0.95 + thick)} ${f(x - w)} ${f(y + drop)}Z`;
}

/** A rosetta poured as stacked chevrons that narrow toward a heart, with a stem pulled through. */
export function Rosetta({ size, cream, shade, leaves = 8, seed = 3, lean = 0, stemWidth = 6, turn = 0 }: RosettaProps) {
  const rand = seeded(seed);
  const bottom = size * 0.78;
  const top = -size * 0.55;
  const bands = Array.from({ length: leaves }, (_, k) => {
    const t = k / (leaves - 1);
    const y = bottom + (top - bottom) * t;
    // Widest a third of the way up from the base, narrow at the tail and at the heart.
    const peak = 0.3;
    const off = (t - peak) / (t < peak ? peak : 1 - peak);
    const swell = Math.max(0, 1 - off * off);
    const w = size * (0.28 + 0.66 * swell) * (0.96 + rand() * 0.08);
    const arch = size * (0.2 + 0.05 * (1 - t));
    const drop = size * (0.2 - 0.04 * t);
    const thick = size * (0.2 - 0.03 * t);
    return chevron(lean * size * 0.03 * (1 - t) + (rand() - 0.5) * size * 0.02, y, w, arch, drop, thick);
  });
  const hy = top - size * 0.16;
  const heart = `M0 ${f(hy + size * 0.22)}C${f(-size * 0.3)} ${f(hy + size * 0.06)} ${f(-size * 0.22)} ${f(hy - size * 0.22)} 0 ${f(hy - size * 0.05)}C${f(size * 0.22)} ${f(hy - size * 0.22)} ${f(size * 0.3)} ${f(hy + size * 0.06)} 0 ${f(hy + size * 0.22)}Z`;
  const tail = bottom + size * 0.36;
  const stem = `M0 ${f(tail)}C${f(-size * 0.025)} ${f(bottom * 0.3)} ${f(size * 0.025)} ${f(top * 0.5)} 0 ${f(hy + size * 0.1)}`;
  return (
    <g transform={`rotate(${turn})`}>
      <g filter="url(#wobble)">
        <g filter="url(#blur-14)" opacity="0.5">
          {bands.map((d) => (
            <path key={`h${d}`} d={d} fill={cream} />
          ))}
        </g>
        {bands.map((d) => (
          <g key={d}>
            <path d={d} fill={shade} opacity="0.5" transform="translate(0 6)" filter="url(#blur-5)" />
            <path d={d} fill={cream} stroke={cream} strokeWidth="13" strokeLinejoin="round" />
            <path d={d} fill="none" stroke={shade} strokeOpacity="0.18" strokeWidth="2.5" />
          </g>
        ))}
        <path d={heart} fill={cream} />
        <path d={heart} fill="none" stroke={shade} strokeOpacity="0.2" strokeWidth="2.5" />
        <path d={stem} fill="none" stroke={shade} strokeWidth={stemWidth} strokeLinecap="round" opacity={stemWidth < 4 ? 0.7 : 0.45} filter="url(#blur-2)" />
      </g>
    </g>
  );
}

interface TulipProps {
  readonly size: number;
  readonly cream: string;
  readonly shade: string;
}

/** A heart with its point down: rounded lobes on top, a notch between them. */
function heart(w: number, y: number, h: number): string {
  const top = y - h * 0.5;
  const bottom = y + h * 0.5;
  return `M0 ${f(bottom)}C${f(-w * 1.15)} ${f(y + h * 0.1)} ${f(-w * 0.78)} ${f(top - h * 0.34)} 0 ${f(top + h * 0.22)}C${f(w * 0.78)} ${f(top - h * 0.34)} ${f(w * 1.15)} ${f(y + h * 0.1)} 0 ${f(bottom)}Z`;
}

/**
 * A tulip: four hearts poured one above the other, each smaller than the last and
 * each pushing into the one below, with a line dragged through to pull the base to a point.
 */
export function Tulip({ size, cream, shade }: TulipProps) {
  const layers = [
    heart(size * 0.74, size * 0.46, size * 0.66),
    heart(size * 0.62, size * 0.1, size * 0.58),
    heart(size * 0.5, size * -0.2, size * 0.5),
    heart(size * 0.37, size * -0.46, size * 0.42),
  ];
  const tail = `M${f(-size * 0.1)} ${f(size * 0.7)}Q0 ${f(size * 1.18)} ${f(size * 0.1)} ${f(size * 0.7)}Z`;
  const all = [tail, ...layers];
  return (
    <g filter="url(#wobble)">
      <g filter="url(#blur-14)" opacity="0.45">
        {all.map((d) => (
          <path key={`h${d}`} d={d} fill={cream} />
        ))}
      </g>
      {all.map((d) => (
        <g key={d}>
          <path d={d} fill={shade} opacity="0.55" transform="translate(0 8)" filter="url(#blur-5)" />
          <path d={d} fill={cream} stroke={cream} strokeWidth="9" strokeLinejoin="round" />
          <path d={d} fill="none" stroke={shade} strokeOpacity="0.34" strokeWidth="3" strokeLinejoin="round" />
        </g>
      ))}
      <path
        d={`M0 ${f(size * 1.05)}C${f(-size * 0.015)} ${f(size * 0.4)} ${f(size * 0.015)} ${f(-size * 0.3)} 0 ${f(-size * 0.62)}`}
        fill="none"
        stroke={shade}
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.5"
        filter="url(#blur-2)"
      />
    </g>
  );
}

interface BubbleProps {
  readonly x: number;
  readonly y: number;
  readonly r: number;
  readonly fill: string;
  readonly edge: string;
  readonly glint?: number;
}

export function Bubble({ x, y, r, fill, edge, glint = 0.7 }: BubbleProps) {
  return (
    <g>
      <circle cx={x + r * 0.12} cy={y + r * 0.2} r={r} fill="#000" opacity="0.18" filter="url(#blur-2)" />
      <circle cx={x} cy={y} r={r} fill={fill} />
      <circle cx={x} cy={y} r={r} fill="none" stroke={edge} strokeWidth={Math.max(1.5, r * 0.12)} opacity="0.8" />
      <ellipse cx={x - r * 0.3} cy={y - r * 0.34} rx={r * 0.34} ry={r * 0.2} fill="#fff" opacity={glint} transform={`rotate(-30 ${x - r * 0.3} ${y - r * 0.34})`} />
    </g>
  );
}

interface FoamProps {
  readonly radius: number;
  readonly count: number;
  readonly seed: number;
  readonly fill: string;
  readonly edge: string;
  readonly minR?: number;
  readonly maxR?: number;
}

/** A scatter of bubbles, bigger toward the middle, always inside the given radius. */
export function BubbleField({ radius, count, seed, fill, edge, minR = 5, maxR = 22 }: FoamProps) {
  const rand = seeded(seed);
  const bubbles = Array.from({ length: count }, () => {
    const angle = rand() * Math.PI * 2;
    const dist = Math.sqrt(rand()) * (radius - maxR);
    const r = minR + (maxR - minR) * rand() ** 2.2 * (1 - (dist / radius) * 0.4);
    return { x: Math.cos(angle) * dist, y: Math.sin(angle) * dist, r };
  });
  return (
    <g>
      {bubbles.map((b) => (
        <Bubble key={`${b.x.toFixed(1)}${b.y.toFixed(1)}`} x={b.x} y={b.y} r={b.r} fill={fill} edge={edge} glint={0.55} />
      ))}
    </g>
  );
}

interface StripesProps {
  readonly radius: number;
  readonly seed: number;
  readonly dark: string;
  readonly light: string;
}

/** Tiger-striping: fine curved streaks that fan out from the centre of a shot of espresso. */
export function TigerStripes({ radius, seed, dark, light }: StripesProps) {
  const rand = seeded(seed);
  const make = (count: number, minW: number, maxW: number) =>
    Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2 + (rand() - 0.5) * 0.1;
      const r0 = radius * (0.08 + rand() * 0.3);
      const r1 = radius * (0.72 + rand() * 0.3);
      const bend = (rand() - 0.5) * 0.9;
      const mid = (r0 + r1) / 2;
      const p = (angle: number, r: number) => `${f(Math.cos(angle) * r)} ${f(Math.sin(angle) * r)}`;
      return {
        d: `M${p(a, r0)}Q${p(a + bend, mid)} ${p(a + bend * 0.55, r1)}`,
        w: minW + rand() * (maxW - minW),
        tone: rand() > 0.42,
      };
    });
  const wide = make(34, 14, 30);
  const fine = make(120, 2.5, 7);
  return (
    <g>
      <g filter="url(#blur-14)">
        {wide.map((s) => (
          <path key={s.d} d={s.d} fill="none" stroke={s.tone ? dark : light} strokeWidth={s.w} strokeLinecap="round" opacity={s.tone ? 0.5 : 0.45} />
        ))}
      </g>
      <g filter="url(#blur-2)">
        {fine.map((s) => (
          <path key={s.d} d={s.d} fill="none" stroke={s.tone ? dark : light} strokeWidth={s.w} strokeLinecap="round" opacity={s.tone ? 0.42 : 0.5} />
        ))}
      </g>
    </g>
  );
}

interface SaltProps {
  readonly radius: number;
  readonly count: number;
  readonly seed: number;
}

/** Flaked sea salt: small angular crystals with a bright face and a shadow. */
export function SeaSalt({ radius, count, seed }: SaltProps) {
  const rand = seeded(seed);
  const flakes = Array.from({ length: count }, () => {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand()) * radius;
    const s = 5 + rand() * 11;
    const rot = rand() * 360;
    const pts = [
      [-s, -s * 0.5],
      [-s * 0.15, -s],
      [s, -s * 0.35],
      [s * 0.7, s * 0.7],
      [-s * 0.45, s * 0.85],
    ]
      .map(([px, py]) => `${(px * (0.8 + rand() * 0.4)).toFixed(1)},${(py * (0.8 + rand() * 0.4)).toFixed(1)}`)
      .join(' ');
    return { x: Math.cos(a) * d, y: Math.sin(a) * d, pts, rot, s };
  });
  return (
    <g>
      {flakes.map((f) => (
        <g key={`${f.x.toFixed(1)}${f.y.toFixed(1)}`} transform={`translate(${f.x.toFixed(1)} ${f.y.toFixed(1)}) rotate(${f.rot.toFixed(0)})`}>
          <polygon points={f.pts} fill="#2a1a10" opacity="0.35" transform="translate(2 3)" />
          <polygon points={f.pts} fill="#fbfaf6" />
          <polygon points={f.pts} fill="none" stroke="#c9c2b6" strokeWidth="1.2" />
          <circle cx={-f.s * 0.3} cy={-f.s * 0.35} r={Math.max(1.2, f.s * 0.14)} fill="#fff" />
        </g>
      ))}
    </g>
  );
}
