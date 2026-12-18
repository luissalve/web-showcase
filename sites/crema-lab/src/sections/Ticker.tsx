import type { RefObject } from 'react';
import ScrollVelocity from '../reactbits/ScrollVelocity.tsx';

const RULES = ['ROASTED ON TUESDAYS', 'POURED ALL WEEK', 'NO SYRUP WALL', 'WATER AT 93°C', 'ONE GRINDER PER BEAN'];
const FACTS = ['18 G IN, 36 G OUT', 'FIVE DRINKS ON THE BOARD', 'FILTER REFILLS $1', 'CLOSED MONDAYS, ROASTING TUESDAYS'];

function Bean() {
  return (
    <svg className="ticker-bean" viewBox="0 0 40 56" aria-hidden="true">
      <ellipse cx="20" cy="28" rx="16" ry="24" fill="currentColor" />
      <path d="M19 6C30 18 10 26 21 34S29 46 19 51" fill="none" stroke="var(--bg)" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

function row(items: readonly string[]) {
  return items.map((item) => (
    <span key={item} className="ticker-item">
      {item}
      <Bean />
    </span>
  ));
}

interface Props {
  readonly sectionRef: RefObject<HTMLElement | null>;
}

/** House rules at scroll speed, on whichever drink colour the tray last showed. */
export function Ticker({ sectionRef }: Props) {
  return (
    <section ref={sectionRef} className="ticker" aria-label="House rules">
      <p className="sr-only">
        {RULES.join('. ')}. {FACTS.join('. ')}.
      </p>
      <div aria-hidden="true">
        <ScrollVelocity
          texts={[<>{row(RULES)}</>, <>{row(FACTS)}</>]}
          velocity={55}
          fontSize="clamp(1.8rem, 5.6vw, 5rem)"
          numCopies={4}
          outlineAlternate
          skewWithVelocity={7}
          scrollerStyle={{ fontFamily: 'var(--font-display)', fontWeight: 400 }}
          scrollerClassName="ticker-scroller"
          parallaxClassName="ticker-row"
        />
      </div>
    </section>
  );
}
