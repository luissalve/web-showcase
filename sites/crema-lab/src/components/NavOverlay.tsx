import { useEffect, useRef } from 'react';
import { DRINKS } from '../lib/drinks.ts';
import StaggeredMenu from '../reactbits/StaggeredMenu.tsx';
import type { StaggeredMenuItem } from '../reactbits/StaggeredMenu.tsx';
import { useCart } from './CartContext.tsx';

const ITEMS: readonly StaggeredMenuItem[] = [
  { label: 'The tray', note: 'Five pours, turning', link: '#top', bg: DRINKS[0].bg, ink: DRINKS[0].ink },
  { label: 'The five', note: 'The menu board', link: '#menu', bg: DRINKS[1].bg, ink: DRINKS[1].ink },
  { label: 'Green to cup', note: 'A roast, minute by minute', link: '#roast', bg: DRINKS[2].bg, ink: DRINKS[2].ink },
  { label: 'Beans by post', note: 'Build a subscription', link: '#beans', bg: DRINKS[3].bg, ink: DRINKS[3].ink },
  { label: 'Find the bar', note: 'Hours and the map', link: '#find', bg: DRINKS[4].bg, ink: DRINKS[4].ink },
  { label: 'Regulars say', note: 'Five short opinions', link: '#regulars', bg: DRINKS[0].bg, ink: DRINKS[0].ink },
];

const LAYERS = DRINKS.slice(0, 3).map((drink) => drink.bg);

/** The full-screen navigation. Focus goes back to the button that opened it. */
export function NavOverlay() {
  const { menuOpen, setMenuOpen } = useCart();
  const opener = useRef<Element | null>(null);

  useEffect(() => {
    if (menuOpen) {
      opener.current = document.activeElement;
      return;
    }
    const element = opener.current;
    if (element instanceof HTMLElement) element.focus({ preventScroll: true });
    opener.current = null;
  }, [menuOpen]);

  return (
    <StaggeredMenu
      open={menuOpen}
      onClose={() => setMenuOpen(false)}
      items={[...ITEMS]}
      colors={LAYERS}
      footer={
        <>
          <span>14 Alder Row</span>
          <span>Concept site. No real café, no real orders.</span>
        </>
      }
    />
  );
}
