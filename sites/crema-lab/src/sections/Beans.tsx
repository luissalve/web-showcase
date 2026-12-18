import { useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent } from 'react';
import { CADENCES, GRINDS, ROASTS, SIZES, describeSubscription, priceCents, savingPercent } from '../lib/pricing.ts';
import type { CadenceId, GrindId, RoastId, SizeGrams, SubscriptionConfig } from '../lib/pricing.ts';
import { BeanBag } from '../components/BeanBag.tsx';
import Counter from '../reactbits/Counter.tsx';
import SplitText from '../reactbits/SplitText.tsx';

const SECTION_COLOURS: Record<RoastId, { readonly bg: string; readonly ink: string }> = {
  fruit: { bg: '#BCD88C', ink: '#213416' },
  house: { bg: '#F2C79C', ink: '#4A2412' },
  dark: { bg: '#B8A5DE', ink: '#211843' },
};

interface ChoiceProps<T extends string | number> {
  readonly legend: string;
  readonly options: readonly { readonly id: T; readonly label: string; readonly hint?: string }[];
  readonly value: T;
  readonly onChange: (next: T) => void;
}

/** A radio group built from buttons: arrows move the choice, Tab leaves the group. */
function Choice<T extends string | number>({ legend, options, value, onChange }: ChoiceProps<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0;
    if (step === 0) return;
    event.preventDefault();
    const current = options.findIndex((option) => option.id === value);
    const next = (current + step + options.length) % options.length;
    onChange(options[next].id);
    refs.current[next]?.focus();
  };

  return (
    <div className="beans-group">
      <p className="beans-legend" id={`legend-${legend}`}>
        {legend}
      </p>
      <div className="beans-options" role="radiogroup" aria-labelledby={`legend-${legend}`} onKeyDown={onKeyDown}>
        {options.map((option, index) => (
          <button
            key={option.id}
            ref={(element) => {
              refs.current[index] = element;
            }}
            type="button"
            role="radio"
            aria-checked={option.id === value}
            tabIndex={option.id === value ? 0 : -1}
            className="beans-option"
            onClick={() => onChange(option.id)}
          >
            <span>{option.label}</span>
            {option.hint ? <small>{option.hint}</small> : null}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Beans() {
  const [config, setConfig] = useState<SubscriptionConfig>({ roast: 'house', grind: 'filter', size: 500, cadence: 'fortnightly' });
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);

  const set = <K extends keyof SubscriptionConfig>(key: K, value: SubscriptionConfig[K]) =>
    setConfig((current) => ({ ...current, [key]: value }));

  const price = priceCents(config);
  const saving = savingPercent(config);
  const roast = ROASTS.find((item) => item.id === config.roast) ?? ROASTS[0];
  const colours = SECTION_COLOURS[config.roast];
  const style = { '--beans-bg': colours.bg, '--beans-ink': colours.ink } as CSSProperties;

  return (
    <section id="beans" className="beans" style={style} aria-labelledby="beans-title">
      <header className="beans-head">
        <SplitText
          tag="h2"
          text="Beans by post"
          className="beans-title"
          textAlign="left"
          splitType="words"
          delay={90}
          duration={1}
          rootMargin="-40px"
        />
        <span id="beans-title" className="sr-only">
          Beans by post, build a subscription
        </span>
        <p className="beans-intro">Pick a roast, a grind, a bag and a rhythm. We roast on Tuesday and post the same day.</p>
      </header>

      <div className="beans-grid">
        <div className="beans-controls">
          <Choice<RoastId>
            legend="Roast"
            options={ROASTS.map((item) => ({ id: item.id, label: item.label }))}
            value={config.roast}
            onChange={(next) => set('roast', next)}
          />
          <p className="beans-roast-note">{roast.note}</p>
          <Choice<GrindId> legend="Grind" options={GRINDS} value={config.grind} onChange={(next) => set('grind', next)} />
          <Choice<SizeGrams>
            legend="Bag"
            options={SIZES.map((item) => ({ id: item.grams, label: item.label }))}
            value={config.size}
            onChange={(next) => set('size', next)}
          />
          <Choice<CadenceId>
            legend="Delivery"
            options={CADENCES.map((item) => ({
              id: item.id,
              label: item.label,
              hint: item.discount > 0 ? `${Math.round(item.discount * 100)}% off` : undefined,
            }))}
            value={config.cadence}
            onChange={(next) => set('cadence', next)}
          />
        </div>

        <aside className="beans-summary" aria-label="Your subscription">
          <BeanBag roast={config.roast} grind={config.grind} size={config.size} cadence={config.cadence} />
          <p className="beans-summary-line">{describeSubscription(config)}</p>
          <p className="beans-price" aria-hidden="true">
            <Counter
              value={price / 100}
              prefix="$"
              decimals={2}
              bounce={0}
              duration={0.7}
              intro={false}
              fontSize="clamp(3.4rem, 7vw, 6rem)"
              fontWeight={400}
              textColor="currentColor"
              style={{ fontFamily: 'var(--font-display)' }}
            />
            <span className="beans-per">per delivery</span>
          </p>
          <p className="sr-only" role="status">
            ${(price / 100).toFixed(2)} per delivery
          </p>
          <p className="beans-saving">{saving > 0 ? `You save ${saving}% against 250 g bags.` : 'Bags at list price. Go bigger or slower to save.'}</p>
          <button
            ref={openerRef}
            type="button"
            className="beans-start"
            onClick={() => dialogRef.current?.showModal()}
          >
            START SUBSCRIPTION
          </button>
        </aside>
      </div>

      <dialog
        ref={dialogRef}
        className="beans-dialog"
        aria-labelledby="beans-dialog-title"
        onClose={() => openerRef.current?.focus()}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <h3 id="beans-dialog-title">This is a concept site</h3>
        <p>
          There is no roastery behind this page, so nothing was ordered, nothing was charged and nothing was sent. You
          picked: {describeSubscription(config)}
        </p>
        <button type="button" className="beans-start" autoFocus onClick={() => dialogRef.current?.close()}>
          GOT IT
        </button>
      </dialog>
    </section>
  );
}
