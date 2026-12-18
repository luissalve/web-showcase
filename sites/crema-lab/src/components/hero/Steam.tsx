const CURLS = [
  { width: 14, opacity: 0.34, base: 0 },
  { width: 11, opacity: 0.28, base: 120 },
  { width: 9, opacity: 0.24, base: 240 },
] as const;
const CURL_PATH = 'M0 52C-34 22 30 4 2 -26S-18 -62 12 -86';
const CURL_SECONDS = 2.6;

/** Three curls of steam. Soft edges come from stacking three strokes, not from a blur filter. */
export function Steam() {
  return (
    <svg viewBox="-110 -110 220 220" aria-hidden="true" className="steam-turn">
      {CURLS.map((curl, i) => (
        <g key={curl.base} transform={`rotate(${curl.base})`}>
          <g className="steam-curl" style={{ animationDelay: `${-(i * CURL_SECONDS) / 3}s` }}>
            <path d={CURL_PATH} fill="none" stroke="#fff" strokeLinecap="round" strokeWidth={curl.width * 2.2} opacity={curl.opacity * 0.28} />
            <path d={CURL_PATH} fill="none" stroke="#fff" strokeLinecap="round" strokeWidth={curl.width * 1.5} opacity={curl.opacity * 0.5} />
            <path d={CURL_PATH} fill="none" stroke="#fff" strokeLinecap="round" strokeWidth={curl.width} opacity={curl.opacity} />
          </g>
        </g>
      ))}
    </svg>
  );
}
