import { useMemo, useRef } from 'react';
import { clockFace, useFieldTime } from '../components/clock.ts';
import { useOnScreen } from '../components/hooks.ts';
import { useConcept } from '../components/ConceptDialog.tsx';
import { Logo } from '../components/Status.tsx';
import { Eyebrow } from '../components/Eyebrow.tsx';
import { Reveal } from '../components/Reveal.tsx';
import { contourSegments } from '../lib/contours.ts';
import { HERO_SITES, siteRisk } from '../lib/sites.ts';
import { makeSampler, statusOf, WORLD_ASPECT } from '../lib/field.ts';
import type { Status } from '../lib/field.ts';
import { NAV_LINKS } from '../components/SiteMenu.tsx';

const COLS = 81;
const ROWS = 51;
const LEVELS = 13;
const VIEW_W = 1000;
const VIEW_H = VIEW_W / WORLD_ASPECT;
const FROZEN_T = 9.4;

/** Contour lines of the field at one frozen moment, as a single SVG path per level. */
function contourPaths(): string[] {
  const sample = makeSampler(FROZEN_T);
  const values = new Float32Array(COLS * ROWS);
  for (let j = 0; j < ROWS; j += 1) {
    for (let i = 0; i < COLS; i += 1) values[j * COLS + i] = sample(i / (COLS - 1), j / (ROWS - 1));
  }
  const sx = VIEW_W / (COLS - 1);
  const sy = VIEW_H / (ROWS - 1);
  const paths: string[] = [];
  const segments: number[] = [];
  for (let l = 0; l < LEVELS; l += 1) {
    contourSegments(values, COLS, ROWS, (l + 1) / (LEVELS + 1), segments);
    let d = '';
    for (let k = 0; k < segments.length; k += 4) {
      d += `M${(segments[k] * sx).toFixed(1)} ${(segments[k + 1] * sy).toFixed(1)}L${(segments[k + 2] * sx).toFixed(1)} ${(segments[k + 3] * sy).toFixed(1)}`;
    }
    if (d) paths.push(d);
  }
  return paths;
}

/** How many of the four sites sit at each status at field time t. */
function countByStatus(t: number): Record<Status, number> {
  const counts: Record<Status, number> = { LOW: 0, WATCH: 0, ACT: 0 };
  for (const site of HERO_SITES) counts[statusOf(siteRisk(site, t))] += 1;
  return counts;
}

export function Footer() {
  const concept = useConcept();
  const ref = useRef<HTMLElement>(null);
  const active = useOnScreen(ref);
  const t = useFieldTime(active);
  const paths = useMemo(contourPaths, []);
  const counts = countByStatus(t);

  return (
    <footer ref={ref} className="relative isolate overflow-hidden border-t border-line bg-night">
      <svg
        className="absolute inset-0 -z-10 h-full w-full opacity-100"
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        {paths.map((d, index) => (
          <path key={index} d={d} fill="none" stroke={index >= paths.length - 3 ? "#ffb547" : "#96d6e6"} strokeOpacity={index >= paths.length - 3 ? 0.2 + (index - (paths.length - 3)) * 0.06 : 0.1 + (index / paths.length) * 0.1} vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      <div className="absolute inset-0 -z-10 [background:linear-gradient(180deg,#05080f_0%,transparent_30%,transparent_60%,#05080f_100%)]" aria-hidden="true" />

      <div className="shell pt-28 min-[901px]:pt-40">
        <Reveal>
          <Eyebrow index="08" label="Next step" />
          <p className="mt-6 max-w-[1000px] font-serif text-[clamp(52px,8vw,128px)] leading-[0.92] tracking-[-0.015em]">
            Be the team that <em className="text-accent">already moved.</em>
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <button type="button" className="btn btn-amber" onClick={() => concept.open('Start in the sandbox')}>
              Start in the sandbox <span aria-hidden="true">→</span>
            </button>
            <a href="#probe" className="btn btn-ghost">
              Ask a point first
            </a>
          </div>
        </Reveal>

        <div className="mt-24 grid gap-10 border-t border-line pt-10 min-[901px]:grid-cols-[1fr_auto] min-[901px]:items-start">
          <div>
            <a href="#top" className="inline-flex items-center gap-2.5 text-[18px] font-semibold tracking-tight" aria-label="Halcyon, back to top">
              <Logo />
              Halcyon
            </a>
            <p className="mt-4 max-w-[460px] text-[14px] leading-relaxed text-muted">
              Concept site. No account, API key or forecast is issued; the field is generated in your browser.
            </p>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-8 gap-y-1">
            {NAV_LINKS.map((link) => (
              <a key={link.label} href={link.href} className="flex min-h-11 items-center text-[14px] text-muted transition-colors hover:text-ink">
                {link.label}
              </a>
            ))}
            <a href="#questions" className="flex min-h-11 items-center text-[14px] text-muted transition-colors hover:text-ink">
              Questions
            </a>
          </nav>
        </div>

        <p className="mono mt-10 flex flex-wrap items-center gap-x-3 gap-y-1 text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-ink" aria-hidden="true" />
          <span>Field nominal</span>
          <span aria-hidden="true">·</span>
          <span>refreshed {clockFace(t)}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{HERO_SITES.length} of {HERO_SITES.length} sites reporting</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {counts.LOW} low · {counts.WATCH} watch · {counts.ACT} act
          </span>
        </p>

        <p className="py-5 text-center text-[12px] text-ink/60">
          Template by{' '}
          <a
            href="https://motionsites.co"
            target="_blank"
            rel="noopener"
            className="underline decoration-1 underline-offset-2 hover:decoration-2 focus-visible:decoration-2"
          >
            motionsites.co
          </a>
        </p>
      </div>
    </footer>
  );
}
