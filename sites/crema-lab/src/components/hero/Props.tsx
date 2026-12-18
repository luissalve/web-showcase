import { seeded } from '../cups/kit.tsx';

/** Counter props, seen from above. Each one is an SVG whose width the hero sets in design units. */

const BEAN_SPOTS: readonly (readonly [number, number, number, number])[] = [
  [38, 40, 20, 8],
  [92, 28, 34, -24],
  [150, 46, 62, 30],
  [58, 98, 100, -8],
  [118, 104, 78, 40],
  [184, 96, 210, 14],
  [30, 150, 140, 22],
  [88, 164, 40, -38],
  [152, 158, 120, 5],
  [206, 150, 10, -20],
];

function Bean({ x, y, turn, tilt }: { readonly x: number; readonly y: number; readonly turn: number; readonly tilt: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn + tilt})`}>
      <ellipse rx="19" ry="27" fill="url(#bean)" />
      <ellipse rx="19" ry="27" fill="none" stroke="#1d0a03" strokeOpacity="0.5" strokeWidth="1.4" />
      <path d="M-2 -25C9 -12 -11 -4 0 2S10 14 1 25" fill="none" stroke="#1a0902" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M-4 -24C6 -12 -14 -4 -3 2S7 14 -2 24" fill="none" stroke="#a9693d" strokeOpacity="0.4" strokeWidth="1.2" strokeLinecap="round" />
      <ellipse cx="-8" cy="-12" rx="5" ry="9" fill="#fff" opacity="0.16" transform="rotate(-18 -8 -12)" />
    </g>
  );
}

export function Beans() {
  return (
    <svg viewBox="0 0 240 190" aria-hidden="true">
      <defs>
        <radialGradient id="bean" cx="0.38" cy="0.32" r="0.8">
          <stop offset="0" stopColor="#8A4E2A" />
          <stop offset="0.55" stopColor="#5A2C14" />
          <stop offset="1" stopColor="#2A1206" />
        </radialGradient>
      </defs>
      {BEAN_SPOTS.map(([x, y, turn, tilt]) => (
        <Bean key={`${x}${y}`} x={x} y={y} turn={turn} tilt={tilt} />
      ))}
    </svg>
  );
}

function Stick({ y, length, shift }: { readonly y: number; readonly length: number; readonly shift: number }) {
  const lines = Array.from({ length: 7 }, (_, i) => 8 + i * 6.2);
  return (
    <g transform={`translate(${shift} ${y})`}>
      <rect x="0" y="0" width={length} height="42" rx="21" fill="url(#cinnamon)" />
      {lines.map((ly, i) => (
        <path key={ly} d={`M${10 + (i % 3) * 14} ${ly}H${length - 14 - (i % 2) * 20}`} stroke="#4a2410" strokeOpacity="0.32" strokeWidth="1.3" strokeLinecap="round" />
      ))}
      <rect x="6" y="5" width={length - 12} height="6" rx="3" fill="#fff" opacity="0.16" />
      <ellipse cx={length - 18} cy="21" rx="20" ry="20" fill="#7B3F1B" />
      <path
        d="M-0 0m1 0a15 15 0 1 1-2 0M0 0a10 10 0 1 0 2 0M0 0a5 5 0 1 1-2 0"
        fill="none"
        stroke="#d99a63"
        strokeWidth="2.4"
        strokeLinecap="round"
        transform={`translate(${length - 18} 21)`}
      />
    </g>
  );
}

export function Cinnamon() {
  return (
    <svg viewBox="0 0 220 112" aria-hidden="true">
      <defs>
        <linearGradient id="cinnamon" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#C7804A" />
          <stop offset="0.55" stopColor="#94512A" />
          <stop offset="1" stopColor="#5C2C12" />
        </linearGradient>
      </defs>
      <Stick y={6} length={200} shift={8} />
      <Stick y={58} length={186} shift={22} />
    </svg>
  );
}

export function StarAnise() {
  const pods = Array.from({ length: 8 }, (_, i) => i * 45);
  return (
    <svg viewBox="-70 -70 140 140" aria-hidden="true">
      <defs>
        <linearGradient id="anise" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a4a28" />
          <stop offset="1" stopColor="#4a2210" />
        </linearGradient>
      </defs>
      {pods.map((angle) => (
        <g key={angle} transform={`rotate(${angle})`}>
          <path d="M0 -6C14 -14 22 -40 0 -64C-22 -40 -14 -14 0 -6Z" fill="url(#anise)" />
          <path d="M0 -6C14 -14 22 -40 0 -64C-22 -40 -14 -14 0 -6Z" fill="none" stroke="#2a1006" strokeOpacity="0.55" strokeWidth="1.4" />
          <path d="M0 -14V-56" stroke="#2a1006" strokeOpacity="0.55" strokeWidth="1.2" />
          <ellipse cx="0" cy="-38" rx="4.6" ry="8" fill="#e7cfa6" />
          <ellipse cx="-1.4" cy="-40" rx="1.4" ry="3" fill="#fff" opacity="0.7" />
        </g>
      ))}
      <circle r="9" fill="#5a2c14" />
      <circle r="9" fill="none" stroke="#2a1006" strokeOpacity="0.6" strokeWidth="1.5" />
    </svg>
  );
}

export function SugarCubes() {
  const rand = seeded(9);
  const cubes: readonly (readonly [number, number, number])[] = [
    [8, 10, -8],
    [68, 4, 11],
    [36, 62, -3],
  ];
  return (
    <svg viewBox="0 0 150 130" aria-hidden="true">
      <defs>
        <linearGradient id="sugar" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e3dccf" />
        </linearGradient>
      </defs>
      {cubes.map(([x, y, turn]) => (
        <g key={`${x}${y}`} transform={`translate(${x} ${y}) rotate(${turn} 34 34)`}>
          <rect x="0" y="0" width="68" height="68" rx="13" fill="url(#sugar)" />
          <rect x="0" y="0" width="68" height="68" rx="13" fill="none" stroke="#c9bfae" strokeWidth="1.5" />
          <rect x="4" y="4" width="60" height="60" rx="10" fill="none" stroke="#fff" strokeOpacity="0.9" strokeWidth="2" />
          {Array.from({ length: 22 }, (_, i) => (
            <circle key={i} cx={8 + rand() * 52} cy={8 + rand() * 52} r={0.7 + rand() * 1.1} fill="#a89a84" opacity="0.55" />
          ))}
        </g>
      ))}
    </svg>
  );
}

export function GoldSpoon() {
  return (
    <svg viewBox="0 0 220 120" aria-hidden="true">
      <defs>
        <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FBE9A6" />
          <stop offset="0.38" stopColor="#E0B35A" />
          <stop offset="0.7" stopColor="#A3762A" />
          <stop offset="1" stopColor="#F0D387" />
        </linearGradient>
        <radialGradient id="gold-bowl" cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#fff3c4" />
          <stop offset="0.5" stopColor="#d9a94f" />
          <stop offset="1" stopColor="#9a6c24" />
        </radialGradient>
      </defs>
      <g transform="rotate(-14 110 60)">
        <path d="M8 66C40 64 90 58 150 56L150 70C90 70 40 72 8 74C2 72 2 68 8 66Z" fill="url(#gold)" />
        <path d="M14 68C50 66 96 62 148 60" fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="172" cy="64" rx="40" ry="26" fill="url(#gold)" />
        <ellipse cx="174" cy="65" rx="33" ry="20" fill="url(#gold-bowl)" />
        <ellipse cx="174" cy="65" rx="33" ry="20" fill="none" stroke="#7a5218" strokeOpacity="0.4" strokeWidth="1.5" />
        <ellipse cx="162" cy="58" rx="13" ry="5.5" fill="#fff" opacity="0.5" transform="rotate(-20 162 58)" />
      </g>
    </svg>
  );
}
