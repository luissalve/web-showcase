import type { ReactNode } from 'react';
import FadeContent from '../reactbits/FadeContent.tsx';

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/** Section entrance: a short fade that starts as the block reaches the lower tenth of the screen. */
export function Reveal({ children, className, delay = 0 }: RevealProps) {
  return (
    <FadeContent duration={0.8} delay={delay} ease="power3.out" threshold={0.12} className={className}>
      {children}
    </FadeContent>
  );
}
