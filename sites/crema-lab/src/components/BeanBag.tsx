import type { CadenceId, GrindId, RoastId, SizeGrams } from '../lib/pricing.ts';
import { seeded } from './cups/kit.tsx';

interface Props {
  readonly roast: RoastId;
  readonly grind: GrindId;
  readonly size: SizeGrams;
  readonly cadence: CadenceId;
}

const ROAST_BEAN: Record<RoastId, string> = { fruit: '#9A6A3C', house: '#6A3E22', dark: '#2E170B' };
const ROAST_LABEL: Record<RoastId, string> = { fruit: 'FRUIT', house: 'HOUSE', dark: 'DARK' };
const ROAST_TILT: Record<RoastId, number> = { fruit: -9, house: 0, dark: 9 };
const BAG_SCALE: Record<SizeGrams, number> = { 250: 0.8, 500: 0.94, 1000: 1.08 };
const GRIND_COUNT: Record<GrindId, { readonly beans: number; readonly specks: number; readonly speck: number }> = {
  whole: { beans: 11, specks: 0, speck: 0 },
  filter: { beans: 3, specks: 70, speck: 4.4 },
  moka: { beans: 2, specks: 110, speck: 3.2 },
  espresso: { beans: 1, specks: 160, speck: 2.4 },
  turkish: { beans: 0, specks: 230, speck: 1.7 },
};
const BOXES: Record<CadenceId, number> = { weekly: 4, fortnightly: 2, monthly: 1 };
const SCATTER_SEED = 17;

/** A top-down kraft pouch with the beans or grounds that spill from it. Roast, grind, bag and rhythm each change something. */
export function BeanBag({ roast, grind, size, cadence }: Props) {
  const rand = seeded(SCATTER_SEED);
  const mix = GRIND_COUNT[grind];
  const tone = ROAST_BEAN[roast];
  const beans = Array.from({ length: mix.beans }, (_, i) => {
    const angle = (i / Math.max(1, mix.beans)) * Math.PI * 2 + rand() * 0.5;
    const dist = 130 + rand() * 36;
    return { x: 180 + Math.cos(angle) * dist * 0.95, y: 190 + Math.sin(angle) * dist * 0.78, turn: rand() * 180, s: 0.8 + rand() * 0.3 };
  });
  const specks = Array.from({ length: mix.specks }, () => {
    const angle = rand() * Math.PI * 2;
    const dist = 112 + rand() * 56;
    return { x: 180 + Math.cos(angle) * dist * 1.0, y: 196 + Math.sin(angle) * dist * 0.86, r: mix.speck * (0.6 + rand() * 0.8) };
  });
  return (
    <svg className="beans-bag" viewBox="0 0 360 400" aria-hidden="true">
      <defs>
        <linearGradient id="kraft" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#E0B87E" />
          <stop offset="1" stopColor="#C4955B" />
        </linearGradient>
      </defs>
      {specks.map((speck) => (
        <circle key={`${speck.x.toFixed(1)}${speck.y.toFixed(1)}`} cx={speck.x} cy={speck.y} r={speck.r} fill={tone} opacity="0.85" />
      ))}
      {beans.map((bean) => (
        <g key={`${bean.x.toFixed(1)}${bean.y.toFixed(1)}`} transform={`translate(${bean.x.toFixed(1)} ${bean.y.toFixed(1)}) rotate(${bean.turn.toFixed(0)}) scale(${bean.s.toFixed(2)})`}>
          <ellipse rx="19" ry="27" cy="3" fill="#000" opacity="0.25" />
          <ellipse rx="18" ry="26" fill={tone} />
          <path d="M0 -24C9 -8 -8 4 0 14s6 8 0 12" fill="none" stroke="#1a0d05" strokeWidth="3.2" strokeLinecap="round" opacity="0.8" />
        </g>
      ))}
      <g className="beans-bag-body" style={{ transform: `rotate(${ROAST_TILT[roast]}deg) scale(${BAG_SCALE[size]})` }}>
        <rect x="76" y="46" width="208" height="296" rx="14" fill="#000" opacity="0.28" transform="translate(6 10)" />
        <rect x="76" y="46" width="208" height="296" rx="14" fill="url(#kraft)" />
        <rect x="76" y="46" width="208" height="46" rx="14" fill="#B48447" />
        <path d="M76 70H284M76 78H284" stroke="#8C6230" strokeWidth="1.6" strokeDasharray="3 4" opacity="0.7" />
        <path d="M80 92L88 100L96 92L104 100L112 92L120 100L128 92L136 100L144 92L152 100L160 92L168 100L176 92L184 100L192 92L200 100L208 92L216 100L224 92L232 100L240 92L248 100L256 92L264 100L272 92L280 100" fill="none" stroke="#8C6230" strokeWidth="1.4" opacity="0.5" />
        <rect x="100" y="120" width="160" height="176" rx="8" fill="#F6EEDF" />
        <rect x="108" y="128" width="144" height="160" rx="5" fill="none" stroke="#2A1A10" strokeWidth="1.4" opacity="0.5" />
        <text x="180" y="168" textAnchor="middle" fill="#2A1A10" fontFamily="'Bowlby One', system-ui, sans-serif" fontSize="25">
          CREMA
        </text>
        <text x="180" y="196" textAnchor="middle" fill="#2A1A10" fontFamily="'Bowlby One', system-ui, sans-serif" fontSize="25">
          LAB
        </text>
        <circle cx="180" cy="232" r="19" fill={tone} />
        <path d="M180 216C185 224 175 229 180 235s3 5 0 9" fill="none" stroke="#F6EEDF" strokeWidth="2.6" strokeLinecap="round" />
        <text x="180" y="272" textAnchor="middle" fill="#2A1A10" fontFamily="'Instrument Sans Variable', system-ui, sans-serif" fontSize="12" fontWeight="800" letterSpacing="3">
          {ROAST_LABEL[roast]} · {size >= 1000 ? '1 KG' : `${size} G`}
        </text>
      </g>
      <g transform="translate(180 378)">
        {Array.from({ length: BOXES[cadence] }, (_, i) => {
          const count = BOXES[cadence];
          const x = (i - (count - 1) / 2) * 34 - 13;
          return (
            <g key={i}>
              <rect x={x} y="-12" width="26" height="22" rx="4" fill="none" stroke="currentColor" strokeWidth="2.2" />
              <path d={`M${x} -4H${x + 26}`} stroke="currentColor" strokeWidth="2" />
            </g>
          );
        })}
      </g>
    </svg>
  );
}
