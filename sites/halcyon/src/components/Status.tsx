import type { Status } from '../lib/field.ts';

export const STATUS_COLOR: Readonly<Record<Status, string>> = {
  LOW: 'var(--color-teal)',
  WATCH: 'var(--color-amber)',
  ACT: 'var(--color-flare)',
};

export { formatRisk } from '../lib/format.ts';

export function StatusBadge({ status, className = '' }: { status: Status; className?: string }) {
  return (
    <span className={`badge ${className}`} data-status={status}>
      {status}
    </span>
  );
}

export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path d="M5 13a9 9 0 0 1 18 0" stroke="#3cc8b4" strokeOpacity=".6" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M9 14a5 5 0 0 1 10 0" stroke="#96d6e6" strokeOpacity=".85" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="14" cy="19" r="3.4" fill="#ffb547" />
    </svg>
  );
}
