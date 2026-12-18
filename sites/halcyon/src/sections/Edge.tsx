import { useRef } from 'react';
import { useReducedMotion } from '../components/clock.ts';
import { Eyebrow } from '../components/Eyebrow.tsx';
import { FieldCanvas } from '../components/FieldCanvas.tsx';
import { useOnScreen } from '../components/hooks.ts';
import { Reveal } from '../components/Reveal.tsx';
import { heroBounds } from '../lib/view.ts';
import CountUp from '../reactbits/CountUp.tsx';
import { AlertFeed } from './edge/AlertFeed.tsx';

interface Figure {
  value: number;
  unit: string;
  label: string;
  caption: string;
}

const FIGURES: readonly Figure[] = [
  { value: 250, unit: 'm', label: 'Grid resolution', caption: 'Cell size around every site you register.' },
  { value: 5, unit: 'min', label: 'Refresh cadence', caption: 'Radar-driven updates; satellite lands every 10.' },
  { value: 10, unit: 'days', label: 'Forecast horizon', caption: 'Hourly for 48 h, then three-hourly to day ten.' },
  { value: 120, unit: 'ms', label: 'Median response', caption: 'From request to JSON, measured at the edge.' },
];

const bandGrid = () => 16;

export function Edge() {
  const ref = useRef<HTMLElement>(null);
  const active = useOnScreen(ref);
  const reduced = useReducedMotion();

  return (
    <section id="edge" ref={ref} className="relative isolate overflow-hidden bg-night py-16 min-[901px]:py-24" aria-labelledby="edge-title">
      <div className="absolute inset-0 -z-10">
        <FieldCanvas kind="band" getBounds={heroBounds} gridStep={bandGrid} className="absolute inset-0 opacity-90" />
        <div
          aria-hidden="true"
          className="absolute inset-0 [background:linear-gradient(180deg,#05080f_0%,rgb(5_8_15_/_0.5)_22%,rgb(5_8_15_/_0.62)_78%,#05080f_100%)]"
        />
      </div>

      <div className="shell">
        <Reveal className="max-w-[820px]">
          <Eyebrow index="05" label="Live at the edge" />
          <h2 id="edge-title" className="mt-5 text-[clamp(44px,5.2vw,76px)] leading-[0.98]">
            Live at the edge.<br /> <em className="text-accent">Four sites, one field.</em>
          </h2>
          <p className="mt-6 max-w-[540px] text-[17px] leading-relaxed text-muted">
            Each row is generated from the field as it moves: a status change at one of the four sites above, with the
            score it had when it crossed.{' '}
            {reduced
              ? 'Motion is reduced on this device, so the field holds one frame and the list stays as it is.'
              : 'Wait a few seconds and the next one arrives.'}
          </p>
        </Reveal>

        <div className="mt-12 grid gap-12 min-[1000px]:grid-cols-[minmax(0,540px)_1fr] min-[1000px]:gap-24">
          <Reveal>
            <AlertFeed active={active} />
          </Reveal>

          <Reveal delay={0.1}>
            <h3 className="mono mb-2 text-muted">Design targets</h3>
            <dl className="m-0 grid gap-x-10 sm:grid-cols-2">
              {FIGURES.map((figure) => (
                <div key={figure.label} className="border-t border-line-strong py-7">
                  <dt className="text-[14px] font-medium">{figure.label}</dt>
                  <dd className="m-0 mt-3">
                    <span className="flex items-baseline gap-2">
                      <CountUp
                        to={figure.value}
                        duration={1.8}
                        easing="expo"
                        trigger="view"
                        className="font-serif text-[clamp(64px,7vw,96px)] leading-[0.85] tabular-nums"
                      />
                      <span className="font-serif text-[30px] italic text-accent">{figure.unit}</span>
                    </span>
                    <span className="mt-3 block max-w-[260px] text-[14px] leading-snug text-muted">{figure.caption}</span>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-2 max-w-[420px] text-[12.5px] leading-snug text-faint">
              Design targets for this concept. Halcyon is fictional and none of these are measured results.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
