import type { RefObject } from 'react';
import { useCart } from '../CartContext.tsx';

interface Props {
  readonly menuRef: RefObject<HTMLButtonElement | null>;
  readonly cartRef: RefObject<HTMLButtonElement | null>;
  readonly showPause: boolean;
  readonly playing: boolean;
  readonly onTogglePause: () => void;
}

/** The square buttons at the top: navigation overlay, tray pause and demo cart. */
export function HeroChrome({ menuRef, cartRef, showPause, playing, onTogglePause }: Props) {
  const { count, popKey, setMenuOpen, setDrawerOpen } = useCart();
  return (
    <>
      <button
        ref={menuRef}
        type="button"
        className="hero-button hero-button-menu"
        aria-label="Open navigation"
        aria-haspopup="dialog"
        onClick={() => setMenuOpen(true)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </button>
      {showPause ? (
        <button
          type="button"
          className="hero-button hero-button-pause"
          aria-label="Auto-turn"
          aria-pressed={playing}
          title={playing ? 'Pause the tray' : 'Resume the tray'}
          onClick={onTogglePause}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {playing ? (
              <path d="M8 5v14M16 5v14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            ) : (
              <path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
            )}
          </svg>
        </button>
      ) : null}
      <button
        ref={cartRef}
        type="button"
        className="hero-button hero-button-cart"
        aria-label={`Cart, ${count} ${count === 1 ? 'item' : 'items'}`}
        aria-haspopup="dialog"
        onClick={() => setDrawerOpen(true)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M3 4h2.2l2.1 10.2a1.6 1.6 0 0 0 1.6 1.3h7.9a1.6 1.6 0 0 0 1.6-1.2L20 8H6.2"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="9.5" cy="19.5" r="1.3" fill="currentColor" />
          <circle cx="17" cy="19.5" r="1.3" fill="currentColor" />
        </svg>
        <span className="cart-badge" data-visible={count > 0} aria-hidden="true">
          <span key={popKey} className="cart-badge-pop">
            {count}
          </span>
        </span>
      </button>
    </>
  );
}
