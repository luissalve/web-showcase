import { useEffect } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const DEBOUNCE_MS = 200;

/** Keeps scroll-triggered reveals honest when fonts load or the page height changes. */
export function useScrollRefresh(): void {
  useEffect(() => {
    let timer = 0;
    let alive = true;
    const refresh = () => {
      if (!alive) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), DEBOUNCE_MS);
    };
    void document.fonts.ready.then(refresh);
    const observer = new ResizeObserver(refresh);
    observer.observe(document.body);
    return () => {
      alive = false;
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, []);
}
