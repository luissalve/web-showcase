import type { ReactNode } from 'react';
import { mixHex } from '../../lib/colour.ts';

/** Deterministic pseudo-random numbers, so every render of a cup is the same cup. */
export function seeded(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const SIZE = 1200;
export const CENTRE = SIZE / 2;

export interface Glaze {
  readonly hi: string;
  readonly mid: string;
  readonly edge: string;
  readonly deep: string;
}

/** Four tones of one glaze, from a lit top to a shaded underside. */
export function glaze(base: string, dark = 0.3): Glaze {
  return {
    hi: mixHex(base, '#ffffff', 0.6),
    mid: base,
    edge: mixHex(base, '#000000', dark * 0.55),
    deep: mixHex(base, '#000000', dark),
  };
}

export function polar(cx: number, cy: number, radius: number, degrees: number): [number, number] {
  const rad = (degrees * Math.PI) / 180;
  return [cx + radius * Math.cos(rad), cy + radius * Math.sin(rad)];
}

export function arcPath(cx: number, cy: number, radius: number, from: number, to: number): string {
  const [x0, y0] = polar(cx, cy, radius, from);
  const [x1, y1] = polar(cx, cy, radius, to);
  const large = Math.abs(to - from) > 180 ? 1 : 0;
  return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${radius} ${radius} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
}

interface RadialProps {
  readonly id: string;
  readonly stops: readonly (readonly [number, string, number?])[];
  readonly fx?: number;
  readonly fy?: number;
  readonly r?: number;
}

export function Radial({ id, stops, fx = 0.38, fy = 0.34, r = 0.78 }: RadialProps) {
  return (
    <radialGradient id={id} cx="0.5" cy="0.5" r={r} fx={fx} fy={fy}>
      {stops.map(([offset, color, opacity]) => (
        <stop key={`${offset}${color}`} offset={offset} stopColor={color} stopOpacity={opacity ?? 1} />
      ))}
    </radialGradient>
  );
}

interface LinearProps {
  readonly id: string;
  readonly stops: readonly (readonly [number, string, number?])[];
  readonly angle?: number;
}

export function Linear({ id, stops, angle = 45 }: LinearProps) {
  const rad = (angle * Math.PI) / 180;
  const x = Math.cos(rad) / 2;
  const y = Math.sin(rad) / 2;
  return (
    <linearGradient id={id} x1={0.5 - x} y1={0.5 - y} x2={0.5 + x} y2={0.5 + y}>
      {stops.map(([offset, color, opacity]) => (
        <stop key={`${offset}${color}`} offset={offset} stopColor={color} stopOpacity={opacity ?? 1} />
      ))}
    </linearGradient>
  );
}

/** Shared filters: soft blurs and fine ceramic grain. */
export function Filters() {
  return (
    <>
      <filter id="blur-2" x="-10%" y="-10%" width="120%" height="120%">
        <feGaussianBlur stdDeviation="2" />
      </filter>
      <filter id="blur-5" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="5" />
      </filter>
      <filter id="blur-14" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="14" />
      </filter>
      <filter id="blur-30" x="-40%" y="-40%" width="180%" height="180%">
        <feGaussianBlur stdDeviation="30" />
      </filter>
      <filter id="finish" x="0" y="0" width="1200" height="1200" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="4" result="noise" />
        <feColorMatrix in="noise" type="saturate" values="0" result="grey" />
        <feComponentTransfer in="grey" result="soft">
          <feFuncR type="linear" slope="0.9" intercept="0.05" />
          <feFuncG type="linear" slope="0.9" intercept="0.05" />
          <feFuncB type="linear" slope="0.9" intercept="0.05" />
          <feFuncA type="linear" slope="0" intercept="1" />
        </feComponentTransfer>
        <feBlend in="soft" in2="SourceGraphic" mode="soft-light" result="grained" />
        <feComposite in="grained" in2="SourceAlpha" operator="in" />
      </filter>
      <filter id="wobble" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.011" numOctaves="2" seed="8" result="field" />
        <feDisplacementMap in="SourceGraphic" in2="field" scale="12" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </>
  );
}

interface RootProps {
  readonly children: ReactNode;
  readonly defs?: ReactNode;
  readonly clipRadius?: number;
}

/** The 1200-unit square every cup is drawn in, with a final film of grain over the whole drink. */
export function CupRoot({ children, defs, clipRadius = 596 }: RootProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${SIZE} ${SIZE}`} width={SIZE} height={SIZE}>
      <defs>
        <Filters />
        <clipPath id="frame">
          <circle cx={CENTRE} cy={CENTRE} r={clipRadius} />
        </clipPath>
        {defs}
      </defs>
      <g clipPath="url(#frame)">
        <g filter="url(#finish)">{children}</g>
      </g>
    </svg>
  );
}

interface SaucerProps {
  readonly cx: number;
  readonly cy: number;
  readonly r: number;
  readonly tones: Glaze;
  /** Opacity of the white glints on a very dark glaze. */
  readonly glint?: number;
  readonly cupR: number;
  readonly cupOffset?: readonly [number, number];
}

export function SaucerDefs({ tones }: { readonly tones: Glaze }) {
  return (
    <>
      <Radial
        id="saucer-body"
        stops={[
          [0, tones.hi],
          [0.55, tones.mid],
          [0.92, tones.edge],
          [1, tones.deep],
        ]}
        fx={0.36}
        fy={0.3}
        r={0.74}
      />
      <Linear
        id="saucer-bevel"
        angle={50}
        stops={[
          [0, '#ffffff', 0.95],
          [0.4, '#ffffff', 0.1],
          [0.6, '#000000', 0.05],
          [1, '#000000', 0.38],
        ]}
      />
      <Radial
        id="saucer-well"
        stops={[
          [0, tones.mid],
          [0.7, tones.edge],
          [1, tones.deep],
        ]}
        fx={0.62}
        fy={0.66}
        r={0.7}
      />
    </>
  );
}

export function Saucer({ cx, cy, r, tones, glint = 0.5, cupR, cupOffset = [0, 0] }: SaucerProps) {
  const [ox, oy] = cupOffset;
  return (
    <g>
      <circle cx={cx + 6} cy={cy + 16} r={r + 4} fill="#1b0f06" opacity="0.28" filter="url(#blur-14)" />
      <circle cx={cx} cy={cy} r={r} fill="url(#saucer-body)" />
      <circle cx={cx} cy={cy} r={r - 11} fill="none" stroke="url(#saucer-bevel)" strokeWidth="22" />
      <circle cx={cx} cy={cy} r={r * 0.79} fill="none" stroke={tones.deep} strokeOpacity="0.28" strokeWidth="3" />
      <circle cx={cx + 1.5} cy={cy + 3} r={r * 0.79} fill="none" stroke="#fff" strokeOpacity="0.22" strokeWidth="2.5" />
      <circle cx={cx} cy={cy} r={r * 0.66} fill="url(#saucer-well)" />
      <circle cx={cx} cy={cy} r={r * 0.66} fill="none" stroke={tones.deep} strokeOpacity="0.4" strokeWidth="7" filter="url(#blur-5)" />
      <circle cx={cx + ox + 18} cy={cy + oy + 30} r={cupR + 4} fill="#150a03" opacity="0.4" filter="url(#blur-14)" />
      <path d={arcPath(cx, cy, r - 6, 196, 262)} fill="none" stroke="#fff" strokeOpacity={glint} strokeWidth="9" strokeLinecap="round" filter="url(#blur-2)" />
      <path d={arcPath(cx, cy, r * 0.79, 200, 250)} fill="none" stroke="#fff" strokeOpacity={glint * 0.5} strokeWidth="5" strokeLinecap="round" filter="url(#blur-2)" />
    </g>
  );
}

interface HandleProps {
  readonly cx: number;
  readonly cy: number;
  readonly r: number;
  readonly angle: number;
  readonly tones: Glaze;
  readonly reach?: number;
  readonly thickness?: number;
}

export function HandleDefs({ tones }: { readonly tones: Glaze }) {
  return (
    <Linear
      id="handle-body"
      angle={100}
      stops={[
        [0, tones.hi],
        [0.45, tones.mid],
        [1, tones.edge],
      ]}
    />
  );
}

/** A top-down cup handle: a loop that leaves the rim and returns to it, drawn for angle 0 then rotated. */
export function Handle({ cx, cy, r, angle, tones, reach = 135, thickness = 52 }: HandleProps) {
  const x = cx + r + reach * 0.42;
  const ry = 64 + thickness * 0.1;
  const rx = reach * 0.62;
  return (
    <g transform={`rotate(${angle} ${cx} ${cy})`}>
      <ellipse cx={x + 12} cy={cy + 22} rx={rx} ry={ry} fill="none" stroke="#150a03" strokeOpacity="0.4" strokeWidth={thickness} filter="url(#blur-14)" />
      <ellipse cx={x} cy={cy} rx={rx} ry={ry} fill="none" stroke="url(#handle-body)" strokeWidth={thickness} />
      <ellipse cx={x} cy={cy} rx={rx} ry={ry} fill="none" stroke={tones.deep} strokeOpacity="0.25" strokeWidth={thickness + 3} />
      <ellipse cx={x - 2} cy={cy - 4} rx={rx} ry={ry} fill="none" stroke="url(#handle-body)" strokeWidth={thickness - 3} />
      <path
        d={`M${x - rx * 0.7} ${cy - ry - 2}Q${x} ${cy - ry - 14} ${x + rx * 0.75} ${cy - ry * 0.55}`}
        fill="none"
        stroke="#fff"
        strokeOpacity="0.8"
        strokeWidth="9"
        strokeLinecap="round"
        filter="url(#blur-2)"
      />
    </g>
  );
}

interface BowlProps {
  readonly cx: number;
  readonly cy: number;
  readonly r: number;
  readonly tones: Glaze;
  readonly inner?: string;
  /** Liquid surface, drawn in a frame whose origin is the liquid centre. */
  readonly children: ReactNode;
  readonly liquidR?: number;
}

export function BowlDefs({ tones, inner }: { readonly tones: Glaze; readonly inner: string }) {
  return (
    <>
      <Radial
        id="lip"
        stops={[
          [0, tones.hi],
          [0.7, tones.mid],
          [1, tones.edge],
        ]}
        fx={0.34}
        fy={0.28}
        r={0.72}
      />
      <Linear
        id="wall"
        angle={60}
        stops={[
          [0, tones.mid],
          [1, tones.deep],
        ]}
      />
      <Radial
        id="inner-wall"
        stops={[
          [0, inner],
          [0.85, mixHex(inner, '#000000', 0.15)],
          [1, mixHex(inner, '#000000', 0.38)],
        ]}
        fx={0.65}
        fy={0.68}
        r={0.6}
      />
    </>
  );
}

/** Cup seen from above: tapering wall, glazed lip, shaded inner wall, then the drink. */
export function Bowl({ cx, cy, r, tones, children, liquidR }: BowlProps) {
  const lip = r * 0.105;
  const inner = r - lip;
  const liquid = liquidR ?? inner * 0.9;
  const lx = cx + 5;
  const ly = cy + 9;
  return (
    <g>
      <circle cx={cx + 9} cy={cy + 15} r={r + 13} fill="url(#wall)" />
      <circle cx={cx + 9} cy={cy + 15} r={r + 13} fill="none" stroke="#fff" strokeOpacity="0.18" strokeWidth="3" />
      <circle cx={cx} cy={cy} r={r} fill="url(#lip)" />
      <circle cx={cx} cy={cy} r={r - 4} fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="3" />
      <circle cx={cx} cy={cy} r={inner} fill="url(#inner-wall)" />
      <clipPath id="bowl-clip">
        <circle cx={cx} cy={cy} r={inner} />
      </clipPath>
      <clipPath id="liquid-clip">
        <circle cx={lx} cy={ly} r={liquid} />
      </clipPath>
      <g clipPath="url(#liquid-clip)">
        <g transform={`translate(${lx} ${ly})`}>{children}</g>
      </g>
      <g clipPath="url(#bowl-clip)">
        <circle cx={cx + 22} cy={cy + 30} r={inner + 4} fill="none" stroke="#120802" strokeOpacity="0.5" strokeWidth="46" filter="url(#blur-14)" />
        <circle cx={lx} cy={ly} r={liquid} fill="none" stroke="#fff" strokeOpacity="0.16" strokeWidth="3" />
      </g>
      <path d={arcPath(cx, cy, r - lip * 0.5, 188, 262)} fill="none" stroke="#fff" strokeOpacity="0.9" strokeWidth={lip * 0.32} strokeLinecap="round" filter="url(#blur-2)" />
      <path d={arcPath(cx, cy, r - lip * 0.5, 292, 318)} fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth={lip * 0.2} strokeLinecap="round" filter="url(#blur-2)" />
    </g>
  );
}
