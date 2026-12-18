import { StatusBadge, formatRisk } from '../../components/Status.tsx';
import { fieldAt, statusOf } from '../../lib/field.ts';
import { formatGeo, toGeo } from '../../lib/sites.ts';

export interface Pin {
  readonly id: number;
  readonly fx: number;
  readonly fy: number;
}

interface PinnedListProps {
  pins: readonly Pin[];
  t: number;
  max: number;
  onRemove: (id: number) => void;
}

export function PinnedList({ pins, t, max, onRemove }: PinnedListProps) {
  return (
    <section aria-label="Pinned points" className="flex-1">
      <div className="flex items-baseline justify-between">
        <h3 className="font-serif text-[26px] leading-none">Pinned</h3>
        <span className="mono text-muted">
          {pins.length} of {max}
        </span>
      </div>
      {pins.length === 0 ? (
        <p className="mt-4 text-[14px] leading-relaxed text-muted">
          Pin a point to keep it on this list. Each pin keeps reading the live field.
        </p>
      ) : (
        <ul className="m-0 mt-3 list-none p-0">
          {pins.map((pin) => {
            const value = fieldAt(pin.fx, pin.fy, t);
            const label = formatGeo(toGeo(pin.fx, pin.fy));
            return (
              <li key={pin.id} className="flex items-center gap-3 border-t border-line py-3">
                <span className="font-serif text-[30px] leading-none tabular-nums">{formatRisk(value)}</span>
                <StatusBadge status={statusOf(value)} />
                <span className="mono min-w-0 flex-1 truncate !text-[11px] text-muted">{label}</span>
                <button
                  type="button"
                  className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full text-muted transition-colors hover:text-ink"
                  aria-label={`Remove pinned point at ${label}`}
                  onClick={() => onRemove(pin.id)}
                >
                  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                    <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
