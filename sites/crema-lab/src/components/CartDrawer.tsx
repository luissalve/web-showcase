import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { DRINKS, formatPrice } from '../lib/drinks.ts';
import type { Drink } from '../lib/drinks.ts';
import { cupUrl } from './cups/cupImages.ts';
import { useCart } from './CartContext.tsx';

const findDrink = (id: string): Drink | undefined => DRINKS.find((drink) => drink.id === id);

/** An empty tray: the ring from the hero with five empty places. */
function EmptyTray() {
  return (
    <svg className="drawer-tray" viewBox="0 0 200 200" aria-hidden="true">
      <circle cx="100" cy="100" r="92" fill="#efe3cb" stroke="#d9c8a6" strokeWidth="2" />
      <circle cx="100" cy="100" r="60" fill="none" stroke="#d9c8a6" strokeWidth="2" strokeDasharray="2 7" />
      {DRINKS.map((drink, index) => {
        const angle = ((index * 72 - 90) * Math.PI) / 180;
        return <circle key={drink.id} cx={100 + Math.cos(angle) * 60} cy={100 + Math.sin(angle) * 60} r="15" fill={drink.bg} opacity="0.55" />;
      })}
    </svg>
  );
}

/** The demo cart. A native dialog gives focus trapping, Escape to close and focus return for free. */
export function CartDrawer() {
  const { cart, count, total, add, decrement, remove, drawerOpen, setDrawerOpen } = useCart();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [note, setNote] = useState('');
  const lastDrink = cart.lines.length > 0 ? findDrink(cart.lines[cart.lines.length - 1].id) : undefined;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    if (drawerOpen && !dialog.open) {
      dialog.showModal();
      document.documentElement.style.overflow = 'hidden';
    }
    if (!drawerOpen && dialog.open) dialog.close();
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [drawerOpen]);

  useEffect(() => {
    if (!drawerOpen) setNote('');
  }, [drawerOpen]);

  return (
    <dialog
      ref={dialogRef}
      className="drawer"
      aria-labelledby="cart-title"
      onClose={() => setDrawerOpen(false)}
      onClick={(event) => {
        if (event.target === dialogRef.current) setDrawerOpen(false);
      }}
    >
      <div className="drawer-inner">
        <header className="drawer-head" style={lastDrink ? ({ background: lastDrink.bg, color: lastDrink.ink } as CSSProperties) : undefined}>
          <h2 id="cart-title">Your cart</h2>
          <button type="button" className="drawer-close" aria-label="Close cart" onClick={() => setDrawerOpen(false)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </header>

        {cart.lines.length === 0 ? (
          <div className="drawer-empty">
            <EmptyTray />
            <p>Nothing here yet.</p>
            <p>Pick a pour from the tray or the menu and it lands here.</p>
            <a href="#menu" className="drawer-link" onClick={() => setDrawerOpen(false)}>
              See the five
            </a>
          </div>
        ) : (
          <ul className="drawer-lines">
            {cart.lines.map((line) => (
              <li key={line.id}>
                <img className="drawer-thumb" src={cupUrl(line.id as Drink['id'])} alt="" width="64" height="64" draggable={false} />
                <div className="drawer-line-name">
                  <strong>{line.name}</strong>
                  <span>{formatPrice(line.priceCents)} each</span>
                </div>
                <div className="drawer-stepper" role="group" aria-label={`Quantity of ${line.name}`}>
                  <button type="button" aria-label={`One less ${line.name}`} onClick={() => decrement(line.id)}>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M6 12h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  </button>
                  <output aria-live="polite">{line.quantity}</output>
                  <button
                    type="button"
                    aria-label={`One more ${line.name}`}
                    onClick={() => add({ id: line.id, name: line.name, priceCents: line.priceCents })}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M6 12h12M12 6v12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  </button>
                </div>
                <span className="drawer-line-total">{formatPrice(line.priceCents * line.quantity)}</span>
                <button type="button" className="drawer-remove" aria-label={`Remove ${line.name}`} onClick={() => remove(line.id)}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 7h14M9 7V5h6v2M7 7l1 12h8l1-12M10 11v5M14 11v5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
        )}

        <footer className="drawer-foot">
          <div className="drawer-total">
            <span>
              Total <small>({count} {count === 1 ? 'item' : 'items'})</small>
            </span>
            <strong>{formatPrice(total)}</strong>
          </div>
          <button
            type="button"
            className="drawer-checkout"
            disabled={count === 0}
            onClick={() => setNote('Concept site: there is no checkout. Nothing was sent and nothing was charged.')}
          >
            Check out
          </button>
          <p className="drawer-note" role="status">
            {note || 'Demo cart, nothing is charged.'}
          </p>
        </footer>
      </div>
    </dialog>
  );
}
