/** The travertine ring, drawn once at 1024 units and rasterised once into an image by the hero. */

export const RING_SIZE = 1024;
/** Transparent margin around the ring, so rotated edges never sample the border of the image. */
const PAD = 16;
export const RING_IMAGE_SCALE = (RING_SIZE + PAD * 2) / RING_SIZE;
const OUTER = 512;
/** Inner radius as a share of the outer radius. */
export const INNER_RATIO = 354 / 462.5;
const INNER = OUTER * INNER_RATIO;
const MID = (OUTER + INNER) / 2;

export function RingSvg() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`${-PAD} ${-PAD} ${RING_SIZE + PAD * 2} ${RING_SIZE + PAD * 2}`} width={RING_SIZE + PAD * 2} height={RING_SIZE + PAD * 2}>
      <defs>
        <linearGradient id="stone" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F6EEDF" />
          <stop offset="0.5" stopColor="#EFE3CE" />
          <stop offset="1" stopColor="#F3E9D8" />
        </linearGradient>
        <radialGradient id="bevel" cx="0.5" cy="0.5" r="0.5">
          <stop offset={(INNER_RATIO - 0.035).toFixed(3)} stopColor="#7a5a38" stopOpacity="0.22" />
          <stop offset={(INNER_RATIO + 0.03).toFixed(3)} stopColor="#ffffff" stopOpacity="0.3" />
          <stop offset="0.9" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.985" stopColor="#7a5a38" stopOpacity="0.2" />
          <stop offset="1" stopColor="#7a5a38" stopOpacity="0.32" />
        </radialGradient>
        <filter id="veins" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="turbulence" baseFrequency="0.0035 0.02" numOctaves="5" seed="11" />
          <feColorMatrix type="matrix" values="0 0 0 0 0.44  0 0 0 0 0.36  0 0 0 0 0.27  -5 0 0 0 1.05" />
        </filter>
        <filter id="speckle" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" />
          <feColorMatrix type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.36  0 0 0 0 0.26  0 0 0 0.55 -0.12" />
        </filter>
        <mask id="annulus">
          <rect width={RING_SIZE} height={RING_SIZE} fill="#000" />
          <circle cx={OUTER} cy={OUTER} r={OUTER} fill="#fff" />
          <circle cx={OUTER} cy={OUTER} r={INNER} fill="#000" />
        </mask>
      </defs>
      <g mask="url(#annulus)">
        <rect width={RING_SIZE} height={RING_SIZE} fill="url(#stone)" />
        <rect width={RING_SIZE} height={RING_SIZE} filter="url(#veins)" opacity="0.55" />
        <rect width={RING_SIZE} height={RING_SIZE} filter="url(#speckle)" opacity="0.5" />
        <rect width={RING_SIZE} height={RING_SIZE} fill="url(#bevel)" />
      </g>
      <circle cx={OUTER} cy={OUTER} r={OUTER - 1.5} fill="none" stroke="#fff" strokeOpacity="0.85" strokeWidth="3" />
      <circle cx={OUTER} cy={OUTER} r={INNER + 1.5} fill="none" stroke="#7a5230" strokeOpacity="0.35" strokeWidth="3" />
      <circle cx={OUTER} cy={OUTER} r={MID} fill="none" stroke="#fff" strokeOpacity="0.1" strokeWidth="1.5" />
    </svg>
  );
}
