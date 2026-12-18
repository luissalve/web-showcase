import { useEffect, useRef, useState } from 'react';
import { useInView } from '../hooks/useInView.ts';
import { WEEK, formatTime, openStatus } from '../lib/hours.ts';
import SplitText from '../reactbits/SplitText.tsx';

const REFRESH_MS = 60_000;

const SANS = "'Instrument Sans Variable', system-ui, sans-serif";
const STREET = 14;
const AVENUE = 18;
const COLUMNS: readonly (readonly [number, number])[] = [
  [22, 143],
  [157, 255],
  [269, 367],
];
const ROWS: readonly (readonly [number, number])[] = [
  [58, 128],
  [138, 205],
  [227, 307],
  [331, 372],
];
const TREES: readonly (readonly [number, number])[] = [
  [186, 232],
  [326, 232],
  [86, 302],
  [210, 302],
  [326, 302],
  [440, 232],
  [560, 232],
  [440, 304],
  [572, 304],
];
const PARK_TREES: readonly (readonly [number, number, number])[] = [
  [418, 84, 15],
  [560, 78, 17],
  [575, 152, 13],
  [424, 160, 12],
  [520, 176, 11],
];

function Blocks() {
  return (
    <g>
      {COLUMNS.flatMap(([x0, x1], col) =>
        ROWS.map(([y0, y1], row) => {
          const tone = (col + row) % 3 === 0 ? '#E3D4B8' : '#E9DDC6';
          return (
            <g key={`${col}-${row}`}>
              <rect x={x0} y={y0 + 3} width={x1 - x0} height={y1 - y0} rx="9" fill="#C9B995" opacity="0.55" />
              <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} rx="9" fill={tone} />
              <rect x={x0 + 12} y={y0 + 12} width={(x1 - x0) * 0.42} height={(y1 - y0) * 0.5} rx="4" fill="#F6EEDF" opacity="0.6" />
            </g>
          );
        }),
      )}
      {[
        [381, 227, 479, 307],
        [493, 227, 622, 307],
        [493, 331, 622, 358],
      ].map(([x0, y0, x1, y1]) => (
        <g key={`${x0}-${y0}`}>
          <rect x={x0} y={y0 + 3} width={x1 - x0} height={y1 - y0} rx="9" fill="#C9B995" opacity="0.55" />
          <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} rx="9" fill="#E9DDC6" />
          <rect x={x0 + 12} y={y0 + 12} width={(x1 - x0) * 0.4} height={(y1 - y0) * 0.45} rx="4" fill="#F6EEDF" opacity="0.6" />
        </g>
      ))}
    </g>
  );
}

function Park() {
  return (
    <g>
      <rect x="388" y="46" width="226" height="168" rx="26" fill="#BCD88C" />
      <rect x="388" y="46" width="226" height="168" rx="26" fill="none" stroke="#9FBE70" strokeWidth="3" />
      <path d="M388 196C440 188 470 168 500 150S574 116 614 120" fill="none" stroke="#F6EEDF" strokeWidth="7" strokeLinecap="round" opacity="0.9" />
      <ellipse cx="478" cy="106" rx="50" ry="30" fill="#9DC4E6" stroke="#F6EEDF" strokeWidth="5" />
      <path d="M452 104C466 96 482 100 496 94" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
      {PARK_TREES.map(([x, y, r]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x + 3} cy={y + 5} r={r} fill="#6F9145" opacity="0.5" />
          <circle cx={x} cy={y} r={r} fill="#7FA24F" />
          <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.4} fill="#9CBF68" />
        </g>
      ))}
    </g>
  );
}

/** A code-drawn neighbourhood: invented streets, a park with a pond, a tram line, a river, a bridge and the bar. */
function BarMap({ live }: { readonly live: boolean }) {
  return (
    <svg className="find-map" viewBox="0 0 640 520" role="img" aria-label="Map of the neighbourhood with Crema Lab on Alder Row, one block from Willow Park" data-live={live}>
      <rect width="640" height="520" fill="#F6EEDF" />
      <Park />
      <Blocks />
      <g fill="none" stroke="#fff">
        <path d={`M0 214H640M0 320H640`} strokeWidth={AVENUE} />
        <path d="M150 0V460M262 0V460M374 0V460" strokeWidth={STREET} />
        <path d="M486 214V460" strokeWidth={STREET} />
        <path d="M0 214H640M0 320H640M150 0V460M262 0V460M374 0V460M486 214V460" stroke="#E4D6BB" strokeWidth="1" strokeDasharray="4 7" />
      </g>
      <g fill="none" stroke="#2A1A10" strokeLinecap="round">
        <path d="M483 222V440M489 222V440" strokeWidth="1.6" opacity="0.55" />
        <path d="M480 240h12M480 270h12M480 300h12M480 330h12M480 360h12M480 390h12" strokeWidth="1.2" opacity="0.3" />
      </g>
      <g fill="#9EBF6F">
        {TREES.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="5" />
        ))}
      </g>
      <path d="M-20 436C120 386 200 476 340 436S560 366 660 406V540H-20Z" fill="#9DC4E6" />
      <path d="M-20 436C120 386 200 476 340 436S560 366 660 406" fill="none" stroke="#F6EEDF" strokeWidth="3" opacity="0.8" />
      <path d="M40 470C140 440 230 500 330 474S520 430 640 456" fill="none" stroke="#fff" strokeWidth="2" opacity="0.35" strokeDasharray="14 18" />
      <g>
        <rect x="364" y="400" width="20" height="120" fill="#fff" />
        <path d="M364 400V520M384 400V520" stroke="#2A1A10" strokeWidth="2.5" />
        <path d="M364 440h20M364 456h20M364 472h20" stroke="#E4D6BB" strokeWidth="2" />
      </g>
      <g fill="#2A1A10" fontFamily={SANS} fontSize="13" fontWeight="700" letterSpacing="2.4" textAnchor="middle" dominantBaseline="central">
        <text x="75" y="214">ALDER ROW</text>
        <text x="570" y="320">MILL LANE</text>
        <text transform="translate(374 116) rotate(-90)">PEAR AVENUE</text>
        <text x="514" y="196" fill="#3F5C1F" fontSize="11" letterSpacing="2.2">WILLOW PARK</text>
      </g>
      <g transform="translate(486 268)">
        <rect x="-11" y="-11" width="22" height="22" rx="6" fill="#2A1A10" />
        <path d="M-5 4h10M-4 -4h8v6h-8z" fill="none" stroke="#F6EEDF" strokeWidth="1.6" strokeLinejoin="round" />
      </g>
      <g transform="translate(336 252) rotate(-24)" fill="none" stroke="#2A1A10" strokeWidth="2" strokeLinecap="round">
        <circle cx="-13" cy="0" r="6" />
        <circle cx="13" cy="0" r="6" />
        <path d="M-13 0L-2 0M13 0L4 -2M-4 -5H4M-1 0L-4 -5" />
        <path d="M10 -3L14 -7" />
      </g>
      <g transform="translate(262 214)">
        <circle className="find-pulse" r="30" fill="#EE9460" />
        <circle r="38" fill="#EE9460" opacity="0.3" />
        <path d="M0 -34C-20 -34 -30 -20 -30 -6C-30 14 0 36 0 36S30 14 30 -6C30 -20 20 -34 0 -34Z" fill="#2A1A10" />
        <circle cx="0" cy="-6" r="13" fill="#F6EEDF" />
        <circle cx="0" cy="-6" r="7" fill="#EE9460" />
      </g>
      <g transform="translate(204 262)">
        <rect width="116" height="32" rx="16" fill="#2A1A10" />
        <text x="58" y="17" textAnchor="middle" dominantBaseline="central" fill="#F6EEDF" fontFamily={SANS} fontSize="13" fontWeight="700" letterSpacing="1.4">
          CREMA LAB
        </text>
      </g>
      <g transform="translate(34 486)" fill="none" stroke="#13294A" strokeWidth="2.4" strokeLinecap="round">
        <path d="M0 0H92M0 -5V5M46 -3V3M92 -5V5" />
        <text x="104" y="1" fill="#13294A" stroke="none" fontFamily={SANS} fontSize="12" fontWeight="700" dominantBaseline="central">
          100 m
        </text>
      </g>
      <g transform="translate(596 486)">
        <circle r="19" fill="#F6EEDF" stroke="#13294A" strokeWidth="2" />
        <path d="M0 -13L5 6L0 2L-5 6Z" fill="#13294A" />
        <text y="-24" textAnchor="middle" fill="#13294A" fontFamily={SANS} fontSize="11" fontWeight="800">N</text>
      </g>
    </svg>
  );
}

export function Find() {
  const [status, setStatus] = useState(() => openStatus(new Date()));
  const mapRef = useRef<HTMLDivElement | null>(null);
  const mapInView = useInView(mapRef);

  useEffect(() => {
    const refresh = () => {
      const next = openStatus(new Date());
      // Most minutes nothing changes: keep the same object so the section does not render again.
      setStatus((previous) => (previous.label === next.label && previous.todayIndex === next.todayIndex ? previous : next));
    };
    const timer = window.setInterval(refresh, REFRESH_MS);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section id="find" className="find" aria-labelledby="find-title">
      <header className="find-head">
        <SplitText
          tag="h2"
          text="Find the bar"
          className="find-title"
          textAlign="left"
          splitType="words"
          delay={90}
          duration={1}
          rootMargin="-40px"
        />
        <span id="find-title" className="sr-only">
          Find the bar
        </span>
      </header>

      <div className="find-grid">
        <div ref={mapRef} className="find-map-card">
          <BarMap live={mapInView} />
        </div>

        <div className="find-info">
          <p className="find-status" data-open={status.open} role="status">
            <span className="find-dot" aria-hidden="true" />
            {status.label}
          </p>
          <address className="find-address">
            14 Alder Row
            <br />
            One block from Willow Park
            <br />
            <small>Invented address for a concept site.</small>
          </address>

          <table className="find-hours">
            <caption className="sr-only">Opening hours</caption>
            <tbody>
              {WEEK.map((day, index) => (
                <tr key={day.name} data-today={index === status.todayIndex}>
                  <th scope="row">{day.name}</th>
                  <td>
                    {day.open === null || day.close === null
                      ? 'Closed, roasting rests'
                      : `${formatTime(day.open)} to ${formatTime(day.close)}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
