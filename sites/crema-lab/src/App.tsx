import { useRef } from 'react';
import { useInView } from './hooks/useInView.ts';
import { CartDrawer } from './components/CartDrawer.tsx';
import { CartPill } from './components/CartPill.tsx';
import { CartProvider } from './components/CartContext.tsx';
import { NavOverlay } from './components/NavOverlay.tsx';
import { Toast } from './components/Toast.tsx';
import { Footer } from './sections/Footer.tsx';
import { Hero } from './sections/Hero.tsx';
import { Beans } from './sections/Beans.tsx';
import { Find } from './sections/Find.tsx';
import { Menu } from './sections/Menu.tsx';
import { Regulars } from './sections/Regulars.tsx';
import { Roast } from './sections/Roast.tsx';
import { Ticker } from './sections/Ticker.tsx';

export function App() {
  const mainRef = useRef<HTMLElement | null>(null);
  const tickerRef = useRef<HTMLElement | null>(null);
  const tickerInView = useInView(tickerRef);
  return (
    <CartProvider>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Hero keepRunning={tickerInView} />
      <main id="main" ref={mainRef} tabIndex={-1}>
        <Ticker sectionRef={tickerRef} />
        <Menu />
        <Roast />
        <Beans />
        <Find />
        <Regulars />
      </main>
      <Footer />
      <Toast />
      <CartPill />
      <NavOverlay />
      <CartDrawer />
    </CartProvider>
  );
}
