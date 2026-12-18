export type RoastId = 'fruit' | 'house' | 'dark';
export type GrindId = 'whole' | 'filter' | 'moka' | 'espresso' | 'turkish';
export type SizeGrams = 250 | 500 | 1000;
export type CadenceId = 'weekly' | 'fortnightly' | 'monthly';

export interface SubscriptionConfig {
  readonly roast: RoastId;
  readonly grind: GrindId;
  readonly size: SizeGrams;
  readonly cadence: CadenceId;
}

export const ROASTS: readonly {
  readonly id: RoastId;
  readonly label: string;
  readonly listCents: number;
  readonly note: string;
}[] = [
  { id: 'fruit', label: 'Fruit', listCents: 1700, note: 'Light. Tea-like, citrus, a floral top note.' },
  { id: 'house', label: 'House', listCents: 1500, note: 'Medium. Honey, orange, the cortado bean.' },
  { id: 'dark', label: 'Dark', listCents: 1400, note: 'Dark, never oily. Cocoa, molasses, toasted nut.' },
];

export const GRINDS: readonly { readonly id: GrindId; readonly label: string }[] = [
  { id: 'whole', label: 'Whole bean' },
  { id: 'filter', label: 'Filter' },
  { id: 'moka', label: 'Moka pot' },
  { id: 'espresso', label: 'Espresso' },
  { id: 'turkish', label: 'Extra fine' },
];

/** `multiplier` is applied to the price of the 250 g bag and already includes the volume discount. */
export const SIZES: readonly { readonly grams: SizeGrams; readonly label: string; readonly multiplier: number }[] = [
  { grams: 250, label: '250 g', multiplier: 1 },
  { grams: 500, label: '500 g', multiplier: 1.9 },
  { grams: 1000, label: '1 kg', multiplier: 3.6 },
];

export const CADENCES: readonly {
  readonly id: CadenceId;
  readonly label: string;
  readonly phrase: string;
  readonly discount: number;
}[] = [
  { id: 'weekly', label: 'Weekly', phrase: 'every week', discount: 0 },
  { id: 'fortnightly', label: 'Fortnightly', phrase: 'every two weeks', discount: 0.04 },
  { id: 'monthly', label: 'Monthly', phrase: 'every month', discount: 0.08 },
];

function pick<T>(list: readonly T[], match: (item: T) => boolean, what: string): T {
  const found = list.find(match);
  if (!found) throw new RangeError(`Unknown ${what}`);
  return found;
}

function parts(config: SubscriptionConfig) {
  const roast = pick(ROASTS, (r) => r.id === config.roast, `roast "${config.roast}"`);
  const grind = pick(GRINDS, (g) => g.id === config.grind, `grind "${config.grind}"`);
  const size = pick(SIZES, (s) => s.grams === config.size, `bag size "${config.size}"`);
  const cadence = pick(CADENCES, (c) => c.id === config.cadence, `cadence "${config.cadence}"`);
  return { roast, grind, size, cadence };
}

/** Price of one delivery in whole cents. */
export function priceCents(config: SubscriptionConfig): number {
  const { roast, size, cadence } = parts(config);
  return Math.round(roast.listCents * size.multiplier * (1 - cadence.discount));
}

/** Percentage saved against buying the same roast as 250 g bags at the list price. */
export function savingPercent(config: SubscriptionConfig): number {
  const { roast, size } = parts(config);
  const list = roast.listCents * (size.grams / 250);
  return Math.round((1 - priceCents(config) / list) * 100);
}

export function describeSubscription(config: SubscriptionConfig): string {
  const { roast, grind, size, cadence } = parts(config);
  const grindText = grind.id === 'whole' ? 'whole bean' : `${grind.label.toLowerCase()} grind`;
  return `${size.label} of ${roast.label} roast, ${grindText}, ${cadence.phrase}.`;
}
