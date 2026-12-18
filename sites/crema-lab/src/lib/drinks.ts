export type DrinkCategory = 'espresso' | 'milk' | 'none';

export interface Drink {
  readonly id: 'matcha' | 'espresso' | 'cortado' | 'flat-white' | 'cocoa';
  /** Two-line name used on the tray. */
  readonly name: readonly [string, string];
  /** One-line name used in lists and the cart. */
  readonly label: string;
  readonly bg: string;
  readonly ink: string;
  readonly category: DrinkCategory;
  readonly priceCents: number;
  readonly contains: string;
  readonly origin: string;
  readonly notes: string;
}

export const DRINKS: readonly Drink[] = [
  {
    id: 'matcha',
    name: ['MATCHA', 'OAT'],
    label: 'Matcha Oat',
    bg: '#BCD88C',
    ink: '#213416',
    category: 'none',
    priceCents: 560,
    contains: '3 g stone-ground matcha whisked at 75°C, 180 ml oat milk, a tulip on top.',
    origin: 'Uji tea farm, first flush',
    notes: 'Fresh grass, toasted rice, a clean sweet finish',
  },
  {
    id: 'espresso',
    name: ['ESPRESSO', 'CREMA'],
    label: 'Espresso',
    bg: '#EE9460',
    ink: '#2E1003',
    category: 'espresso',
    priceCents: 330,
    contains: '18 g in, 36 g out, 28 seconds. Water at 93°C. Nothing else.',
    origin: 'House blend: Huila and Sidama',
    notes: 'Dark honey, blood orange, a little cocoa nib',
  },
  {
    id: 'cortado',
    name: ['CORTADO', 'ROSETTA'],
    label: 'Cortado',
    bg: '#9DC4E6',
    ink: '#13294A',
    category: 'milk',
    priceCents: 420,
    contains: 'A double shot cut with 60 ml of silky milk, poured into a rosetta.',
    origin: 'Sidama natural, roasted Tuesday',
    notes: 'Caramel, stewed plum, soft and short',
  },
  {
    id: 'flat-white',
    name: ['FLAT WHITE', 'DOUBLE'],
    label: 'Flat White',
    bg: '#F2C79C',
    ink: '#4A2412',
    category: 'milk',
    priceCents: 480,
    contains: 'A ristretto double, 140 ml of microfoam, a rosetta that is allowed to be uneven.',
    origin: 'Cauca washed, roasted Tuesday',
    notes: 'Brown sugar, hazelnut, baked apple skin',
  },
  {
    id: 'cocoa',
    name: ['SEA SALT', 'COCOA'],
    label: 'Sea Salt Cocoa',
    bg: '#B8A5DE',
    ink: '#211843',
    category: 'none',
    priceCents: 520,
    contains: '64% single-origin chocolate melted into steamed whole milk, flaked sea salt on the foam.',
    origin: 'Chocolate from Esmeraldas',
    notes: 'Dark chocolate, malt, a bright salty edge',
  },
];

export const TRAVERTINE = '#F6EEDF';
export const ESPRESSO_BROWN = '#2A1A10';

export interface BarItem {
  readonly name: string;
  readonly detail: string;
  readonly priceCents: number;
  readonly category: DrinkCategory;
}

export const ALSO_ON_THE_BAR: readonly BarItem[] = [
  { name: 'Filter, by the cup', detail: 'V60, 15 g to 250 ml, changes daily', priceCents: 400, category: 'espresso' },
  { name: 'Batch brew', detail: 'Today\u2019s pot, refills 1 dollar', priceCents: 300, category: 'espresso' },
  { name: 'Cold brew', detail: '18 hours steeped, over one big cube', priceCents: 450, category: 'espresso' },
  { name: 'Cardamom bun', detail: 'Baked at 6:00, gone by noon', priceCents: 380, category: 'none' },
  { name: 'Brown butter shortbread', detail: 'Two fingers, salted', priceCents: 300, category: 'none' },
];

export type MenuFilter = 'all' | DrinkCategory;

export const MENU_FILTERS: readonly { readonly id: MenuFilter; readonly label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'espresso', label: 'Espresso' },
  { id: 'milk', label: 'With milk' },
  { id: 'none', label: 'No coffee' },
];

export function filterByCategory<T extends { readonly category: DrinkCategory }>(
  items: readonly T[],
  filter: MenuFilter,
): readonly T[] {
  return filter === 'all' ? items : items.filter((item) => item.category === filter);
}

export function formatPrice(cents: number): string {
  const dollars = Math.floor(cents / 100);
  const rest = String(cents % 100).padStart(2, '0');
  return `$${dollars}.${rest}`;
}
