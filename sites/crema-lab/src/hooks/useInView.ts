import { useEffect, useState } from 'react';
import type { RefObject } from 'react';

/** True while the element is within `margin` of the viewport. */
export function useInView(ref: RefObject<Element | null>, margin = '0px', once = false): boolean {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        // Entries arrive oldest first, and more than one can be waiting: the last one is the state now.
        const { isIntersecting } = entries[entries.length - 1];
        setInView(isIntersecting);
        if (isIntersecting && once) observer.disconnect();
      },
      { rootMargin: margin },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, margin, once]);
  return inView;
}
