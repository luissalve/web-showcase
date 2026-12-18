import { fieldAt } from './field.ts';

export interface Site {
  readonly id: string;
  readonly name: string;
  readonly kind: string;
  /** Position in the world, as fractions across and down. */
  readonly fx: number;
  readonly fy: number;
}

export const HERO_SITES: readonly Site[] = [
  { id: '01', name: 'Harbour DC', kind: 'Distribution centre', fx: 0.665, fy: 0.31 },
  { id: '02', name: 'Rail yard', kind: 'Rail yard', fx: 0.86, fy: 0.22 },
  { id: '03', name: 'Cold store', kind: 'Cold store', fx: 0.6, fy: 0.6 },
  { id: '04', name: 'North depot', kind: 'Depot', fx: 0.79, fy: 0.47 },
];

export const WATCHED_SITE = HERO_SITES[3];

export function siteRisk(site: Site, t: number): number {
  return fieldAt(site.fx, site.fy, t);
}

export function siteLabel(site: Site): string {
  return `Site ${site.id} · ${site.name}`;
}

const LAT_NORTH = 51.9;
const LAT_SPAN = 6.4;
const LON_WEST = -9.8;
const LON_SPAN = 14.4;

export interface GeoPoint {
  readonly lat: number;
  readonly lon: number;
}

/** Invented coordinates for a world position. They point at no real place. */
export function toGeo(fx: number, fy: number): GeoPoint {
  return { lat: LAT_NORTH - fy * LAT_SPAN, lon: LON_WEST + fx * LON_SPAN };
}

export function formatGeo({ lat, lon }: GeoPoint): string {
  const ns = lat >= 0 ? 'N' : 'S';
  const ew = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(3)}° ${ns}, ${Math.abs(lon).toFixed(3)}° ${ew}`;
}
