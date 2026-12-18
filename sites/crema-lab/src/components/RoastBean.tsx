import { FIRST_CRACK_END, FIRST_CRACK_START, ROAST_DURATION, beanColour } from '../lib/roast.ts';

const STEPS = 5;
const STEP_DEGREES = 360 / STEPS;
const NOTCH_RADIUS = 176;

interface Props {
  readonly seconds: number;
}

/** The bean on a travertine disc, like one cup on the hero tray. The disc turns one 72° notch per phase of the roast. */
export function RoastBean({ seconds }: Props) {
  const colour = beanColour(seconds);
  const progress = seconds / ROAST_DURATION;
  const swell = 1 + progress * 0.22;
  const crack = seconds >= FIRST_CRACK_START && seconds < FIRST_CRACK_END;
  const step = Math.min(STEPS - 1, Math.floor(progress * STEPS));
  const turn = `rotate(${step * STEP_DEGREES}deg)`;
  return (
    <svg className="roast-bean" viewBox="0 0 400 400" aria-hidden="true">
      <defs>
        <radialGradient id="bean-light" cx="34%" cy="26%" r="78%">
          <stop offset="0" stopColor="#fff" stopOpacity="0.36" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.3" />
        </radialGradient>
        <radialGradient id="disc-light" cx="36%" cy="24%" r="85%">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="0.7" stopColor="#f6eedf" />
          <stop offset="1" stopColor="#e4d6bb" />
        </radialGradient>
      </defs>
      <circle cx="200" cy="208" r="192" fill="#000" opacity="0.28" />
      <circle cx="200" cy="200" r="192" fill="url(#disc-light)" />
      <circle cx="200" cy="200" r="150" fill="none" stroke="#2a1a10" strokeOpacity="0.1" strokeWidth="2" />
      <g className="roast-turn" style={{ transform: turn }}>
        {Array.from({ length: STEPS }, (_, index) => {
          const angle = (index * STEP_DEGREES - 90) * (Math.PI / 180);
          return (
            <circle
              key={index}
              cx={200 + Math.cos(angle) * NOTCH_RADIUS}
              cy={200 + Math.sin(angle) * NOTCH_RADIUS}
              r={index === 0 ? 7 : 4.5}
              fill={index === 0 ? '#c9774a' : '#2a1a10'}
              opacity={index === 0 ? 1 : 0.28}
            />
          );
        })}
        <ellipse cx="206" cy="226" rx={92 * swell} ry="12" fill="#2a1a10" opacity="0.18" />
        <g transform={`translate(200 198) rotate(-24) scale(${(0.7 * swell).toFixed(3)}) translate(-200 -196)`}>
          <ellipse cx="200" cy="196" rx="124" ry="168" fill={colour} />
          <ellipse cx="200" cy="196" rx="124" ry="168" fill="url(#bean-light)" />
          <path
            d="M194 38C246 106 142 150 200 214s46 100-8 144"
            fill="none"
            stroke="#1a0d05"
            strokeWidth={crack ? 24 : 16 + progress * 5}
            strokeLinecap="round"
            opacity="0.82"
          />
          {progress > 0.5 ? (
            <g fill="none" stroke="#1a0d05" strokeWidth="4" opacity={Math.min(0.5, (progress - 0.5) * 1.4)}>
              <path d="M120 150c22 10 36 8 52-4M246 252c18-4 32 2 44 14M132 268c16-6 30-4 40 6" />
            </g>
          ) : null}
        </g>
      </g>
    </svg>
  );
}
