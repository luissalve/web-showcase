import { useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { DRINKS } from '../lib/drinks.ts';
import SplitText from '../reactbits/SplitText.tsx';
import Stack from '../reactbits/Stack.tsx';
import type { StackControls } from '../reactbits/Stack.tsx';

interface Quote {
  readonly text: string;
  readonly name: string;
  readonly order: string;
  readonly drink: number;
}

/** Invented regulars. None of these people exist. */
const QUOTES: readonly Quote[] = [
  { text: 'I came for the matcha and stayed because nobody asked me to pick a syrup.', name: 'Maya', order: 'Matcha oat, 8:10 on Wednesdays', drink: 0 },
  { text: 'Twenty-eight seconds, no speech. The best espresso on my walk to the station.', name: 'Tomás', order: 'Espresso, standing up', drink: 1 },
  { text: 'The cortado is the size it should be. I have stopped ordering anything bigger.', name: 'Priya', order: 'Cortado, every day but Monday', drink: 2 },
  { text: 'Flat white with the Tuesday beans, still warm from the roaster. That is the whole review.', name: 'Jonas', order: 'Flat white, Tuesday 7:30', drink: 3 },
  { text: 'My daughter calls it the hot chocolate place. She is correct and it is not even close.', name: 'Elena', order: 'Cocoa, extra cinnamon', drink: 4 },
];

function QuoteCard({ quote }: { readonly quote: Quote }) {
  const drink = DRINKS[quote.drink];
  return (
    <figure className="quote-card" style={{ '--card-bg': drink.bg, '--card-ink': drink.ink } as CSSProperties}>
      <blockquote>{quote.text}</blockquote>
      <figcaption>
        <strong>{quote.name}</strong>
        <span>{quote.order}</span>
      </figcaption>
    </figure>
  );
}

export function Regulars() {
  const [top, setTop] = useState(0);
  const controls = useRef<StackControls | null>(null);
  return (
    <section id="regulars" className="regulars" aria-labelledby="regulars-title">
      <div className="regulars-copy">
        <SplitText
          tag="h2"
          text="Regulars say"
          className="regulars-title"
          textAlign="left"
          splitType="words"
          delay={90}
          duration={1}
          rootMargin="-40px"
        />
        <span id="regulars-title" className="sr-only">
          Regulars say
        </span>
        <p className="regulars-intro">
          Drag a card away, tap it, or use the arrows. Five invented regulars, one real opinion about syrup.
        </p>
        <div className="regulars-nav">
          <button type="button" className="regulars-step" aria-label="Previous quote" onClick={() => controls.current?.previous()}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button type="button" className="regulars-step" aria-label="Next quote" onClick={() => controls.current?.next()}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <p className="regulars-count" aria-live="polite">
            Quote {top + 1} of {QUOTES.length}
          </p>
        </div>
        <svg className="regulars-flat" viewBox="0 0 360 150" aria-hidden="true">
          <g transform="translate(80 74)">
            {[
              [-46, -28, 24],
              [-14, -46, -40],
              [24, -34, 70],
              [-30, 6, 10],
              [8, 12, -64],
              [46, 2, 32],
            ].map(([x, y, r]) => (
              <g key={`${x}${y}`} transform={`translate(${x} ${y}) rotate(${r})`}>
                <ellipse rx="15" ry="21" cy="3" fill="#2a1a10" opacity="0.2" />
                <ellipse rx="14" ry="20" fill="#5a2f17" />
                <path d="M0 -18C7 -6 -6 3 0 11s4 6 0 8" fill="none" stroke="#1a0d05" strokeWidth="2.6" strokeLinecap="round" opacity="0.8" />
              </g>
            ))}
          </g>
          <g transform="translate(190 108) rotate(-18)">
            <path d="M0 0H138" stroke="#b9842f" strokeWidth="7" strokeLinecap="round" />
            <path d="M0 0H138" stroke="#f0cf82" strokeWidth="2.4" strokeLinecap="round" transform="translate(0 -1.6)" />
            <ellipse cx="-10" cy="0" rx="24" ry="16" fill="#d9a441" />
            <ellipse cx="-14" cy="-3" rx="15" ry="9" fill="#f0cf82" opacity="0.75" />
          </g>
        </svg>
        <ul className="sr-only">
          {QUOTES.map((quote) => (
            <li key={quote.name}>
              {quote.name}, {quote.order}: {quote.text}
            </li>
          ))}
        </ul>
      </div>

      <div className="regulars-stack">
        <Stack
          cards={QUOTES.map((quote) => (
            <QuoteCard key={quote.name} quote={quote} />
          ))}
          layout="fan"
          visible={4}
          spread={0.9}
          radius={28}
          frame={0}
          tilt={18}
          threshold={80}
          speed={1}
          sendToBackOnClick
          onChange={setTop}
          controlsRef={controls}
        />
      </div>
    </section>
  );
}
