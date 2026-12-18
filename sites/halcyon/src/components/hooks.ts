import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';

/**
 * Text for a polite live region. It changes only after `key` has held a new value for `delayMs`, and never for the
 * value the component mounted with, so a dragged slider is read out once and a page load is not read out at all.
 */
export function useSettledAnnouncement(key: string, describe: () => string, delayMs: number): string {
  const [announcement, setAnnouncement] = useState('');
  const announcedKey = useRef(key);
  const describeRef = useRef(describe);
  useEffect(() => {
    describeRef.current = describe;
  });
  useEffect(() => {
    if (key === announcedKey.current) return undefined;
    const timer = window.setTimeout(() => {
      announcedKey.current = key;
      setAnnouncement(describeRef.current());
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [key, delayMs]);
  return announcement;
}

/** True while the element is within `margin` of the viewport and the tab is visible. */
export function useOnScreen(ref: RefObject<Element | null>, margin = '120px'): boolean {
  const [intersecting, setIntersecting] = useState(false);
  const [tabVisible, setTabVisible] = useState(() => !document.hidden);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    // Entries arrive oldest first, and more than one can be waiting: the last one is the state now.
    const observer = new IntersectionObserver((entries) => setIntersecting(entries[entries.length - 1].isIntersecting), {
      rootMargin: margin,
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, margin]);

  useEffect(() => {
    const onChange = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onChange);
    return () => document.removeEventListener('visibilitychange', onChange);
  }, []);

  return intersecting && tabVisible;
}

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const list = window.matchMedia(query);
    const onChange = () => setMatches(list.matches);
    onChange();
    list.addEventListener('change', onChange);
    return () => list.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

/** Width and height of an element, kept current with a ResizeObserver. */
export function useElementSize(ref: RefObject<Element | null>): { width: number; height: number } {
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const observer = new ResizeObserver((entries) => {
      const { width, height } = entries[entries.length - 1].contentRect;
      setSize((previous) => (previous.width === width && previous.height === height ? previous : { width, height }));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return size;
}

/** Becomes true the first time the element is on screen and stays true. */
export function useOnceOnScreen(ref: RefObject<Element | null>, threshold = 0.35): boolean {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element || seen) return undefined;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) setSeen(true);
    }, { threshold });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, seen, threshold]);
  return seen;
}
