import { useCart } from './CartContext.tsx';

/** Confirmation for the demo cart. Always mounted so screen readers hear each change. */
export function Toast() {
  const { toast } = useCart();
  return (
    <div className="toast-region" role="status" aria-live="polite">
      {toast ? (
        <div key={toast.id} className="toast">
          <strong>Added {toast.name} to your cart</strong>
          <span>Demo cart · nothing is charged</span>
        </div>
      ) : null}
    </div>
  );
}
