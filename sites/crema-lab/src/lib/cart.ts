export interface CartItem {
  readonly id: string;
  readonly name: string;
  readonly priceCents: number;
}

export interface CartLine extends CartItem {
  readonly quantity: number;
}

export interface CartState {
  readonly lines: readonly CartLine[];
}

export const EMPTY_CART: CartState = Object.freeze({ lines: Object.freeze([]) as readonly CartLine[] });

export function addItem(cart: CartState, item: CartItem): CartState {
  const existing = cart.lines.some((line) => line.id === item.id);
  if (existing) {
    return { lines: cart.lines.map((line) => (line.id === item.id ? { ...line, quantity: line.quantity + 1 } : line)) };
  }
  return { lines: [...cart.lines, { ...item, quantity: 1 }] };
}

export function decrementItem(cart: CartState, id: string): CartState {
  const target = cart.lines.find((line) => line.id === id);
  if (!target) return cart;
  if (target.quantity <= 1) return removeItem(cart, id);
  return { lines: cart.lines.map((line) => (line.id === id ? { ...line, quantity: line.quantity - 1 } : line)) };
}

export function removeItem(cart: CartState, id: string): CartState {
  if (!cart.lines.some((line) => line.id === id)) return cart;
  return { lines: cart.lines.filter((line) => line.id !== id) };
}

export function cartCount(cart: CartState): number {
  return cart.lines.reduce((sum, line) => sum + line.quantity, 0);
}

export function cartTotal(cart: CartState): number {
  return cart.lines.reduce((sum, line) => sum + line.quantity * line.priceCents, 0);
}
