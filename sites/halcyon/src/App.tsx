import { ConceptProvider } from './components/ConceptDialog.tsx';
import { SiteMenuProvider } from './components/SiteMenu.tsx';
import { useScrollRefresh } from './components/useScrollRefresh.ts';
import { Api } from './sections/Api.tsx';
import { Edge } from './sections/Edge.tsx';
import { Faq } from './sections/Faq.tsx';
import { Feeds } from './sections/Feeds.tsx';
import { Footer } from './sections/Footer.tsx';
import { Hero } from './sections/Hero.tsx';
import { Pricing } from './sections/Pricing.tsx';
import { Probe } from './sections/Probe.tsx';
import { StickyBar } from './sections/StickyBar.tsx';
import { Teams } from './sections/Teams.tsx';

export function App() {
  useScrollRefresh();
  return (
    <ConceptProvider>
      <SiteMenuProvider>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-ink focus:px-4 focus:py-2 focus:text-night"
      >
        Skip to content
      </a>
      <Hero />
      <main id="main">
        <Feeds />
        <Probe />
        <Api />
        <Teams />
        <Edge />
        <Pricing />
        <Faq />
      </main>
      <Footer />
      <StickyBar />
      </SiteMenuProvider>
    </ConceptProvider>
  );
}
