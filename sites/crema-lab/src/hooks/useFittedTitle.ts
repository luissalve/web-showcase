import { useEffect, useState } from 'react';
import type { RefObject } from 'react';

const SAMPLE_PX = 100;
const TRACKING_EM = -0.01;
const FALLBACK_UNITS = 150;

/** Font size, in design units, that makes the heading exactly `targetUnits` wide in Bowlby One. */
export function useFittedTitle(ref: RefObject<HTMLElement | null>, targetUnits: number, ready: boolean): number {
  const [size, setSize] = useState(FALLBACK_UNITS);
  useEffect(() => {
    if (!ready) return;
    const text = ref.current?.textContent ?? '';
    const context = document.createElement('canvas').getContext('2d');
    if (!context || !text) return;
    context.font = `${SAMPLE_PX}px "Bowlby One"`;
    context.letterSpacing = `${TRACKING_EM * SAMPLE_PX}px`;
    const width = context.measureText(text).width;
    if (width > 0) setSize((targetUnits / width) * SAMPLE_PX);
  }, [ref, targetUnits, ready]);
  return size;
}
