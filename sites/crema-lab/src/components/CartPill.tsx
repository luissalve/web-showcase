import { useEffect, useState } from 'react';
import { formatPrice } from '../lib/drinks.ts';
import { useCart } from './CartContext.tsx';

/** A small cart reminder, shown once something is in the cart and the hero buttons are out of sight. */
export function CartPill() {
  const { count, total, setDrawerOpen } = useCart();
  const [covered, setCovered] = useState({ hero: true, footer: false });

  useEffect(() => {
    const watch = (id: 'hero' | 'footer', elementId: string) => {
      const element = document.getElementById(elementId);
      if (!element) return undefined;
      const observer = new IntersectionObserver((entries) => {
        const { isIntersecting } = entries[entries.length - 1];
        setCovered((current) => ({ ...current, [id]: isIntersecting }));
      });
      observer.observe(element);
      return observer;
    };
    const observers = [watch('hero', 'top'), watch('footer', 'footer')];
    return () => observers.forEach((observer) => observer?.disconnect());
  }, []);

  const visible = count > 0 && !covered.hero && !covered.footer;
  return (
    <button
      type="button"
      className="cart-pill"
      data-visible={visible}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      aria-label={`Open cart, ${count} ${count === 1 ? 'item' : 'items'}, ${formatPrice(total)}`}
      onClick={() => setDrawerOpen(true)}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M3 4h2.2l2.1 10.2a1.6 1.6 0 0 0 1.6 1.3h7.9a1.6 1.6 0 0 0 1.6-1.2L20 8H6.2"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="9.5" cy="19.5" r="1.3" fill="currentColor" />
        <circle cx="17" cy="19.5" r="1.3" fill="currentColor" />
      </svg>
      <span>{count}</span>
      <span>{formatPrice(total)}</span>
    </button>
  );
}
