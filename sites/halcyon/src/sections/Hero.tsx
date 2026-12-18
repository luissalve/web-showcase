import { useRef } from 'react';
import type { CSSProperties } from 'react';
import { useConcept } from '../components/ConceptDialog.tsx';
import { FieldCanvas } from '../components/FieldCanvas.tsx';
import { useElementSize, useOnScreen } from '../components/hooks.ts';
import ShinyText from '../reactbits/ShinyText.tsx';
import { heroBounds, showsWholeWorld } from '../lib/view.ts';
import { ForecastPanel } from './hero/ForecastPanel.tsx';
import { HeroNav } from './hero/HeroNav.tsx';
import { SiteMarkers } from './hero/SiteMarkers.tsx';

const SPECS = ['REST + webhooks', 'Any lat / long', '10-day horizon'];
const heroGrid = (width: number) => (width < 700 ? 10 : 8);

function stagger(index: number): CSSProperties {
  return { '--i': index } as CSSProperties;
}

export function Hero() {
  const concept = useConcept();
  const heroRef = useRef<HTMLElement>(null);
  const active = useOnScreen(heroRef, '0px');
  const size = useElementSize(heroRef);
  // The site dots sit at whole-world positions, so they are drawn only while the canvas behind them shows the whole
  // world. On a tall hero, a tablet held upright for one, the canvas shows a window on the storm instead.
  const wholeWorld = size.height > 0 && showsWholeWorld(size.width / size.height);

  return (
    <header id="top" ref={heroRef} className="relative isolate flex min-h-[max(100svh,720px)] flex-col overflow-hidden bg-night">
      <div className="graticule absolute inset-x-0 top-0 z-0 h-[100svh] min-h-[720px] max-[900px]:h-[min(100%,980px)] min-[901px]:inset-0 min-[901px]:h-auto">
        <FieldCanvas kind="hero" getBounds={heroBounds} gridStep={heroGrid} className="absolute inset-0" />
      </div>

      {/* Shade layer: keeps the copy readable. Left-to-right on wide screens, top-to-bottom on phones. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] max-[900px]:[background:linear-gradient(180deg,rgb(5_8_15_/_0.5)_0%,rgb(5_8_15_/_0.55)_36%,rgb(5_8_15_/_0.6)_55%,rgb(5_8_15_/_0.4)_78%,#0a101c_100%)] min-[901px]:[background:linear-gradient(0deg,#0a101c_0%,transparent_26%),linear-gradient(90deg,#05080f_0%,rgb(5_8_15_/_0.9)_26%,transparent_66%),linear-gradient(180deg,#05080f_0%,transparent_16%)]"
      />

      <HeroNav />
      {wholeWorld ? <SiteMarkers active={active} /> : null}

      <div className="relative z-10 flex flex-1 flex-col px-[22px] pb-10 pt-[112px] min-[901px]:static min-[901px]:block min-[901px]:p-0">
        <div className="min-[901px]:absolute min-[901px]:gutter-left min-[901px]:top-1/2 min-[901px]:w-[min(560px,44vw)] min-[901px]:-translate-y-1/2">
          <p
            className="enter mono inline-flex items-center gap-2.5 rounded-full border border-line px-3.5 py-2 !text-[11px] text-muted"
            style={stagger(0)}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-amber" aria-hidden="true" />
            <span>Hourly site risk ·</span>
            <ShinyText text="Public beta" color="#ffc982" shineColor="#ffffff" speed={3.125} shineWidth={34} />
          </p>

          <h1
            className="enter mt-6 text-[clamp(54px,6.6vw,104px)] leading-[0.94] tracking-[-0.015em]"
            style={stagger(1)}
          >
            See the storm
            <br />
            <em className="text-accent">before it lands.</em>
          </h1>

          <p className="enter mt-6 max-w-[500px] text-[17px] leading-[1.55] text-muted min-[901px]:text-[18px]" style={stagger(2)}>
            Halcyon reads satellite, radar and station feeds and turns them into an hourly risk score for every site you
            operate — so teams can reroute, restock or close early while there&rsquo;s still time.
          </p>

          <div className="enter mt-8 flex flex-wrap gap-3" style={stagger(3)}>
            <button type="button" className="btn btn-amber" onClick={() => concept.open('Request API access')}>
              Request API access <span aria-hidden="true">→</span>
            </button>
            <a href="#api" className="btn btn-ghost">
              Read the docs
            </a>
          </div>

          <ul className="enter mono mt-8 flex list-none flex-wrap gap-x-4 gap-y-2 p-0 text-muted" style={stagger(4)}>
            {SPECS.map((spec, index) => (
              <li key={spec} className="flex items-center gap-4">
                {spec}
                {index < SPECS.length - 1 ? (
                  <span className="text-amber" aria-hidden="true">
                    /
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-10 min-[901px]:absolute min-[901px]:bottom-7 min-[901px]:gutter-right min-[901px]:mt-0 min-[1200px]:bottom-14">
          <ForecastPanel active={active} />
        </div>
      </div>
    </header>
  );
}
