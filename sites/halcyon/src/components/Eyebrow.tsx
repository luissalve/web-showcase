/** A mono section marker: the number keeps the page's rhythm legible from any screenful. */
export function Eyebrow({ index, label }: { index: string; label: string }) {
  return (
    <p className="mono flex items-center gap-3 text-muted">
      <span className="text-accent tabular-nums">{index}</span>
      <span className="h-px w-8 bg-line-strong" aria-hidden="true" />
      <span>{label}</span>
    </p>
  );
}
