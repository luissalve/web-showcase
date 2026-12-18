import { STATUS_COLOR, formatRisk } from '../../components/Status.tsx';
import { ACT_MIN, LOW_MAX, statusOf } from '../../lib/field.ts';

const CHART_H = 76;
const MIN_SPAN = 0.2;
const FLOOR = 0.1;

interface Span {
  readonly low: number;
  readonly span: number;
}

/** A local value window around the six readings, at least MIN_SPAN wide, so a small change still shows. */
function windowFor(values: readonly number[]): Span {
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const span = Math.max(MIN_SPAN, hi - lo);
  const centre = (lo + hi) / 2;
  const low = Math.min(1 - span, Math.max(0, centre - span / 2));
  return { low, span };
}

/** The next six hours at the crosshair, drawn as the same instrument as the hero panel: bars and the two thresholds. */
export function NextHours({ values }: { values: readonly number[] }) {
  const view = windowFor(values);
  const place = (level: number) => (level - view.low) / view.span;
  const lines = [
    { level: LOW_MAX, colour: 'rgb(255 181 71 / 0.75)', name: 'watch 0.45' },
    { level: ACT_MIN, colour: 'rgb(255 106 61 / 0.85)', name: 'act 0.70' },
  ].filter((line) => place(line.level) > 0.04 && place(line.level) < 1);

  return (
    <div className="mt-3">
      <div className="relative" style={{ height: CHART_H }}>
        {lines.map((line) => (
          <span
            key={line.name}
            className="absolute inset-x-0 border-t border-dashed"
            style={{ bottom: `${place(line.level) * 100}%`, borderColor: line.colour }}
            aria-hidden="true"
          />
        ))}
        <ol className="absolute inset-0 m-0 flex list-none items-end gap-2 p-0" aria-label="Hourly risk for the next six hours">
          {values.map((value, index) => {
            const status = statusOf(value);
            const fraction = FLOOR + (1 - FLOOR) * Math.min(1, Math.max(0, place(value)));
            return (
              <li
                key={index}
                className="relative h-full flex-1"
                aria-label={`Plus ${index + 1} hours, ${formatRisk(value)}, ${status}`}
              >
                <span
                  className="absolute inset-x-0 bottom-0 block origin-bottom rounded-[1px] transition-transform duration-150 ease-linear"
                  style={{ height: '100%', transform: `scaleY(${fraction})`, background: STATUS_COLOR[status] }}
                />
              </li>
            );
          })}
        </ol>
      </div>
      <ol className="mono m-0 mt-2 flex list-none gap-2 p-0 !text-[12px] text-muted" aria-hidden="true">
        {values.map((_, index) => (
          <li key={index} className="flex-1 text-center">
            +{index + 1}h
          </li>
        ))}
      </ol>
      <p className="mono mt-2 flex gap-4 !text-[11px] text-faint" aria-hidden="true">
        {lines.length === 0 ? <span>Bars scaled to the next six hours</span> : lines.map((line) => <span key={line.name}>- - - {line.name}</span>)}
      </p>
    </div>
  );
}
