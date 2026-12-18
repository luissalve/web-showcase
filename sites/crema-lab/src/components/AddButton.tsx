import type { ReactNode } from 'react';
import type { CartItem } from '../lib/cart.ts';
import ClickSpark from '../reactbits/ClickSpark.tsx';
import { useCart } from './CartContext.tsx';

interface Props {
  readonly item: CartItem;
  readonly className?: string;
  readonly sparkColor: string;
  readonly children: ReactNode;
  readonly label?: string;
}

/** Adds one item to the demo cart. ClickSpark gives the press a small burst, on mouse, touch and keyboard. */
export function AddButton({ item, className, sparkColor, children, label }: Props) {
  const { add } = useCart();
  return (
    <ClickSpark
      className="!inline-block !h-auto !w-auto"
      sparkColor={sparkColor}
      shape="dot"
      sparkCount={9}
      sparkSize={7}
      sparkRadius={34}
      duration={620}
      easing="ease-out"
      randomness={0.3}
    >
      <button type="button" className={className} aria-label={label} onClick={() => add(item)}>
        {children}
      </button>
    </ClickSpark>
  );
}
