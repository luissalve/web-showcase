import type { CSSProperties } from 'react';
import { PERIOD } from '../../lib/field.ts';

// Three small loops. Each repeats every half period (6.25 s), so they stay in step with the field.
const LOOP = PERIOD / 2;
const W = 220;
const H = 112;

const ICE = '#96d6e6';

function delay(seconds: number): CSSProperties {
  return { animationDelay: `${seconds.toFixed(3)}s` };
}

/** A satellite swath crossing a grid: cells light as the band passes over them. */
export function SwathDiagram() {
  const cols = 11;
  const rows = 5;
  const band = 64;
  const travel = W + band + 40;
  const dots = Array.from({ length: cols * rows }, (_, k) => {
    const col = k % cols;
    const row = Math.floor(k / cols);
    const x = 14 + col * 19.2;
    const y = 18 + row * 19;
    // The band's centre reaches x at this fraction of the loop; the dot's blink peaks halfway through its own cycle.
    const reach = (x + band / 2 + 20) / travel;
    return { x, y, key: k, d: (reach - 0.5) * LOOP - row * 0.04 };
  });

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" aria-hidden="true">
      <defs>
        <linearGradient id="swath-fill" x1="0" x2="1">
          <stop offset="0" stopColor={ICE} stopOpacity="0" />
          <stop offset="0.7" stopColor={ICE} stopOpacity="0.22" />
          <stop offset="1" stopColor={ICE} stopOpacity="0.5" />
        </linearGradient>
      </defs>
      <path d="M0 78 C 50 50, 90 96, 140 62 S 200 34, 220 40" fill="none" stroke={ICE} strokeOpacity="0.16" />
      <path d="M0 98 C 60 72, 100 108, 150 84 S 205 60, 220 66" fill="none" stroke={ICE} strokeOpacity="0.1" />
      {dots.map((dot) => (
        <circle key={dot.key} cx={dot.x} cy={dot.y} r="1.7" fill={ICE} className="feed-dot" style={delay(dot.d)} />
      ))}
      <g style={{ animation: `swath ${LOOP}s linear infinite` }}>
        <polygon points={`0,0 ${band},0 ${band - 18},${H} -18,${H}`} fill="url(#swath-fill)" />
        <line x1={band} y1="0" x2={band - 18} y2={H} stroke={ICE} strokeOpacity="0.7" />
      </g>
    </svg>
  );
}

const BLIPS: ReadonlyArray<{ angle: number; radius: number }> = [
  { angle: 20, radius: 22 },
  { angle: 110, radius: 40 },
  { angle: 205, radius: 30 },
  { angle: 300, radius: 48 },
];

/** A radar arc sweeping round: echoes flare as it passes them. */
export function RadarDiagram() {
  const cx = 110;
  const cy = 56;
  const radius = 52;
  const wedge = `M ${cx} ${cy} L ${cx + radius} ${cy} A ${radius} ${radius} 0 0 0 ${cx + radius * Math.cos(-0.9)} ${cy + radius * Math.sin(-0.9)} Z`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" aria-hidden="true">
      <defs>
        <linearGradient id="radar-fill" x1="1" y1="0" x2="0.2" y2="0">
          <stop offset="0" stopColor={ICE} stopOpacity="0.5" />
          <stop offset="1" stopColor={ICE} stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.34, 0.67, 1].map((ring) => (
        <circle key={ring} cx={cx} cy={cy} r={radius * ring} fill="none" stroke={ICE} strokeOpacity="0.2" />
      ))}
      <line x1={cx - radius} y1={cy} x2={cx + radius} y2={cy} stroke={ICE} strokeOpacity="0.12" />
      <line x1={cx} y1={cy - radius} x2={cx} y2={cy + radius} stroke={ICE} strokeOpacity="0.12" />
      {BLIPS.map((blip) => {
        const a = (blip.angle * Math.PI) / 180;
        const passes = (blip.angle / 360) * LOOP;
        return (
          <circle
            key={blip.angle}
            cx={cx + blip.radius * Math.cos(a)}
            cy={cy + blip.radius * Math.sin(a)}
            r="3"
            fill="#eaf0fa"
            className="feed-dot"
            style={{ animationDelay: `${(passes - LOOP * 0.04).toFixed(3)}s`, animationName: 'echo' }}
          />
        );
      })}
      <g style={{ transformOrigin: `${cx}px ${cy}px`, animation: `spin ${LOOP}s linear infinite` }}>
        <path d={wedge} fill="url(#radar-fill)" />
        <line x1={cx} y1={cy} x2={cx + radius} y2={cy} stroke={ICE} strokeOpacity="0.85" />
      </g>
      <circle cx={cx} cy={cy} r="2.2" fill={ICE} />
    </svg>
  );
}

const STATIONS: ReadonlyArray<readonly [number, number]> = [
  [26, 30], [64, 78], [88, 24], [120, 62], [150, 28], [176, 84], [198, 46], [44, 56], [136, 92],
];

// Which stations are joined by the interpolation mesh, as indices into STATIONS.
const MESH: ReadonlyArray<readonly [number, number]> = [
  [0, 7], [0, 2], [7, 1], [7, 3], [2, 3], [2, 4], [3, 4], [3, 8], [1, 3], [1, 8], [4, 6], [6, 5], [8, 5], [3, 6],
];
const READINGS: ReadonlyArray<readonly [number, string]> = [
  [2, '1013 hPa'],
  [5, '12 °C'],
  [7, '7 m/s'],
];

/** Weather stations reporting one after another, each with a ripple, joined by the mesh that interpolates between them. */
export function StationDiagram() {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" aria-hidden="true">
      {MESH.map(([from, to]) => (
        <line key={`${from}-${to}`} x1={STATIONS[from][0]} y1={STATIONS[from][1]} x2={STATIONS[to][0]} y2={STATIONS[to][1]} stroke={ICE} strokeOpacity="0.2" />
      ))}
      {STATIONS.map(([x, y], index) => {
        const at = (index / STATIONS.length) * LOOP;
        return (
          <g key={`${x}-${y}`}>
            <circle
              cx={x}
              cy={y}
              r="16"
              fill="none"
              stroke={ICE}
              strokeWidth="1.2"
              style={{
                transformOrigin: `${x}px ${y}px`,
                animation: `ripple ${LOOP}s var(--ease-out-quart) infinite`,
                animationDelay: `${at.toFixed(3)}s`,
              }}
            />
            <circle cx={x} cy={y} r="2.6" fill="#eaf0fa" />
          </g>
        );
      })}
      {READINGS.map(([index, text]) => (
        <text key={text} x={STATIONS[index][0] + 7} y={STATIONS[index][1] - 7} fill={ICE} fillOpacity="0.9" stroke="#05080f" strokeWidth="3" paintOrder="stroke" fontSize="8.5" fontFamily="var(--font-mono)">
          {text}
        </text>
      ))}
    </svg>
  );
}
