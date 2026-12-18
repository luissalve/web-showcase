import { useEffect, useReducer, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';
import { AddButton } from '../components/AddButton.tsx';
import { cupUrl } from '../components/cups/cupImages.ts';
import {
  ALSO_ON_THE_BAR,
  DRINKS,
  ESPRESSO_BROWN,
  MENU_FILTERS,
  TRAVERTINE,
  filterByCategory,
  formatPrice,
} from '../lib/drinks.ts';
import type { Drink, MenuFilter } from '../lib/drinks.ts';
import { NO_TINT, menuTint } from '../lib/menuTint.ts';
import CircularText from '../reactbits/CircularText.tsx';
import SplitText from '../reactbits/SplitText.tsx';

function MenuBadge() {
  return (
    <div className="menu-badge" aria-hidden="true">
      <CircularText
        text="FRESH POUR · ROASTED WEEKLY · "
        size={156}
        fontSize={14}
        fontWeight={700}
        letterSpacing={2.2}
        spinDuration={26}
        onHover="slowDown"
        color="currentColor"
      >
        <svg viewBox="0 0 40 56" width="34" height="48">
          <ellipse cx="20" cy="28" rx="16" ry="24" fill="currentColor" />
          <path d="M19 6C30 18 10 26 21 34S29 46 19 51" fill="none" stroke="var(--menu-bg)" strokeWidth="4" strokeLinecap="round" />
        </svg>
      </CircularText>
    </div>
  );
}

const CENTRE_BAND = '-42% 0px -42% 0px';

interface RowProps {
  readonly drink: Drink;
  readonly index: number;
  readonly turns: number;
  readonly onPoint: (id: string) => void;
}

function DrinkRow({ drink, index, turns, onPoint }: RowProps) {
  return (
    <li
      className="menu-row"
      data-drink={drink.id}
      onPointerEnter={() => onPoint(drink.id)}
      onFocus={() => onPoint(drink.id)}
      onClick={() => onPoint(drink.id)}
    >
      <div className="menu-cup" style={{ '--turn': turns } as CSSProperties}>
        <img src={cupUrl(drink.id)} alt="" width="200" height="200" loading="lazy" draggable={false} />
      </div>
      <div className="menu-text">
        <span className="menu-index" aria-hidden="true">
          {String(index + 1).padStart(2, '0')}
        </span>
        <h3 className="menu-name">{drink.label}</h3>
        <p className="menu-contains">{drink.contains}</p>
      </div>
      <dl className="menu-meta">
        <div>
          <dt>Origin</dt>
          <dd>{drink.origin}</dd>
        </div>
        <div>
          <dt>Tastes of</dt>
          <dd>{drink.notes}</dd>
        </div>
      </dl>
      <div className="menu-buy">
        <span className="menu-price">{formatPrice(drink.priceCents)}</span>
        <AddButton
          item={{ id: drink.id, name: drink.label, priceCents: drink.priceCents }}
          className="menu-add"
          sparkColor={drink.ink}
          label={`Add ${drink.label} to the demo cart, ${formatPrice(drink.priceCents)}`}
        >
          ADD
        </AddButton>
      </div>
    </li>
  );
}

export function Menu() {
  const [filter, setFilter] = useState<MenuFilter>('all');
  const [tint, dispatch] = useReducer(menuTint, NO_TINT);
  const listRef = useRef<HTMLOListElement | null>(null);

  const drinks = filterByCategory(DRINKS, filter);
  const extras = filterByCategory(ALSO_ON_THE_BAR, filter);
  const active = DRINKS.find((drink) => drink.id === tint.active) ?? null;

  // The row that crosses the middle of the screen takes the section colour, so touch gets the tint too.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const id = (entry.target as HTMLElement).dataset.drink;
          if (id) dispatch({ type: entry.isIntersecting ? 'centre' : 'uncentre', id });
        });
      },
      { rootMargin: CENTRE_BAND },
    );
    list.querySelectorAll('.menu-row').forEach((row) => observer.observe(row));
    return () => observer.disconnect();
  }, [filter]);

  const point = (id: string) => dispatch({ type: 'point', id });
  // A finger "leaves" the moment it lifts, which would take the colour away from the row it just tapped.
  const releaseUnlessTouch = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'touch') dispatch({ type: 'release' });
  };
  const style = {
    '--menu-bg': active?.bg ?? TRAVERTINE,
    '--menu-ink': active?.ink ?? ESPRESSO_BROWN,
  } as CSSProperties;

  return (
    <section
      id="menu"
      className="menu"
      style={style}
      aria-label="The five"
      onPointerLeave={releaseUnlessTouch}
      onBlur={() => dispatch({ type: 'release' })}
    >
      <header className="menu-head">
        <div>
          <SplitText
            tag="h2"
            text="The five"
            className="menu-title"
            textAlign="left"
            splitType="chars"
            delay={40}
            duration={1}
            rootMargin="-40px"
          />
          <p className="menu-intro">
            Five signature drinks, one grinder each, and a rule: if it needs a syrup, it is not on the board. Point at a
            row to turn its cup.
          </p>
        </div>
        <MenuBadge />
      </header>

      <div className="menu-chips" role="group" aria-label="Filter the menu">
        {MENU_FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            className="menu-chip"
            aria-pressed={filter === item.id}
            onClick={() => {
              if (item.id === filter) return;
              setFilter(item.id);
              // The rows are about to be replaced; whichever one lands in the middle band takes the colour.
              dispatch({ type: 'reset' });
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
      <p className="sr-only" role="status">
        Showing {drinks.length} of {DRINKS.length} signature drinks
      </p>

      {drinks.length > 0 ? (
        <ol className="menu-list" key={filter} ref={listRef}>
          {drinks.map((drink) => (
            <DrinkRow key={drink.id} drink={drink} index={DRINKS.indexOf(drink)} turns={tint.turns[drink.id] ?? 0} onPoint={point} />
          ))}
        </ol>
      ) : (
        <p className="menu-empty">Nothing in that group. Try another chip.</p>
      )}

      <div className="menu-also">
        <h3>Also on the bar</h3>
        {extras.length > 0 ? (
          <ul>
            {extras.map((item) => (
              <li key={item.name}>
                <span className="menu-also-name">
                  {item.name}
                  <small>{item.detail}</small>
                </span>
                <span className="menu-leader" aria-hidden="true" />
                <span className="menu-also-price">{formatPrice(item.priceCents)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="menu-empty">Nothing else in this group.</p>
        )}
      </div>
    </section>
  );
}
