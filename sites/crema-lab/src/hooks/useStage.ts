import { useEffect, useState } from 'react';
import type { RefObject } from 'react';
import { LANDSCAPE, portraitLayout } from '../lib/tray.ts';
import type { FrameLayout, PortraitFrame } from '../lib/tray.ts';

const PORTRAIT_BELOW = 0.9;
const SHORT_SCREEN = 560;
const SHORT_FRAME_HEIGHT = 770;
const PORTRAIT_FRAME_HEIGHT = 760;

export interface Stage {
  readonly unit: number;
  readonly portrait: boolean;
  readonly frame: FrameLayout | PortraitFrame;
}

const INITIAL: Stage = { unit: 1, portrait: false, frame: LANDSCAPE };

/** Fits the design frame to the hero. Landscape is 1440 x 900 units, portrait is 390 wide. */
export function computeStage(width: number, height: number): Stage {
  if (width / height < PORTRAIT_BELOW) {
    const unit = Math.min(width / 390, height / PORTRAIT_FRAME_HEIGHT);
    return { unit, portrait: true, frame: portraitLayout(height / unit) };
  }
  const frameHeight = height < SHORT_SCREEN ? SHORT_FRAME_HEIGHT : LANDSCAPE.height;
  const unit = Math.min(width / LANDSCAPE.width, height / frameHeight);
  return { unit, portrait: false, frame: { ...LANDSCAPE, height: frameHeight } };
}

export function useStage(ref: RefObject<HTMLElement | null>): Stage {
  const [stage, setStage] = useState<Stage>(INITIAL);
  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const measure = () => {
      const { width, height } = element.getBoundingClientRect();
      if (width > 0 && height > 0) setStage(computeStage(width, height));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return stage;
}
