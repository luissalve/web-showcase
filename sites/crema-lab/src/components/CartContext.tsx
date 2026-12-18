import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import type { MutableRefObject, ReactNode } from 'react';
import {
  EMPTY_CART,
  addItem,
  cartCount,
  cartTotal,
  decrementItem,
  removeItem,
  type CartItem,
  type CartState,
} from '../lib/cart.ts';

export interface ToastMessage {
  readonly id: number;
  readonly name: string;
}

interface CartApi {
  readonly cart: CartState;
  readonly count: number;
  readonly total: number;
  readonly add: (item: CartItem) => void;
  readonly decrement: (id: string) => void;
  readonly remove: (id: string) => void;
  readonly drawerOpen: boolean;
  readonly setDrawerOpen: (open: boolean) => void;
  readonly toast: ToastMessage | null;
  /** Increments on every add, so the badge can replay its pop. */
  readonly popKey: number;
  readonly menuOpen: boolean;
  readonly setMenuOpen: (open: boolean) => void;
  /** Called by the hero so a purchase stretches the current hold. */
  readonly onAddRef: MutableRefObject<(() => void) | null>;
}

const TOAST_MS = 2600;
const CartContext = createContext<CartApi | null>(null);

export function CartProvider({ children }: { readonly children: ReactNode }) {
  const [cart, setCart] = useState<CartState>(EMPTY_CART);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [popKey, setPopKey] = useState(0);
  const toastTimer = useRef<number | undefined>(undefined);
  const toastId = useRef(0);
  const onAddRef = useRef<(() => void) | null>(null);

  const add = useCallback((item: CartItem) => {
    setCart((current) => addItem(current, item));
    setPopKey((key) => key + 1);
    toastId.current += 1;
    setToast({ id: toastId.current, name: item.name });
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), TOAST_MS);
    onAddRef.current?.();
  }, []);

  const decrement = useCallback((id: string) => setCart((current) => decrementItem(current, id)), []);
  const remove = useCallback((id: string) => setCart((current) => removeItem(current, id)), []);

  const value = useMemo<CartApi>(
    () => ({
      cart,
      count: cartCount(cart),
      total: cartTotal(cart),
      add,
      decrement,
      remove,
      drawerOpen,
      setDrawerOpen,
      toast,
      popKey,
      menuOpen,
      setMenuOpen,
      onAddRef,
    }),
    [cart, add, decrement, remove, drawerOpen, toast, popKey, menuOpen],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartApi {
  const value = useContext(CartContext);
  if (!value) throw new Error('useCart must be used inside CartProvider');
  return value;
}
