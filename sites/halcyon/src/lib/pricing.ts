export type Billing = 'monthly' | 'annual';

export interface Tier {
  /** Highest site number this rate applies to. */
  readonly upTo: number;
  /** Dollars per site per month. */
  readonly perSite: number;
}

export const SANDBOX_SITES = 3;
export const ENTERPRISE_FROM = 200;
export const MAX_SITES = 250;
export const ANNUAL_DISCOUNT = 0.18;

export const TIERS: readonly Tier[] = [
  { upTo: 10, perSite: 38 },
  { upTo: 50, perSite: 29 },
  { upTo: ENTERPRISE_FROM, perSite: 21 },
];

export interface Estimate {
  readonly sites: number;
  /** Dollars per month, rounded to whole dollars. */
  readonly total: number;
  /** Blended dollars per site per month, two decimals. */
  readonly perSite: number;
  /** Dollars per month saved against paying monthly. */
  readonly saving: number;
  /** True above the self-serve range: the estimate is a floor, not a quote. */
  readonly enterprise: boolean;
}

export function clampSites(value: number): number {
  if (!Number.isFinite(value)) return SANDBOX_SITES;
  return Math.min(MAX_SITES, Math.max(1, Math.round(value)));
}

function graduated(sites: number): number {
  let total = 0;
  let from = 0;
  for (const tier of TIERS) {
    const inTier = Math.max(0, Math.min(sites, tier.upTo) - from);
    total += inTier * tier.perSite;
    from = tier.upTo;
  }
  const beyond = Math.max(0, sites - from);
  return total + beyond * TIERS[TIERS.length - 1].perSite;
}

export type PlanId = 'sandbox' | 'ops' | 'enterprise';

/** The plan to point a visitor at. It reads the same enterprise flag as the estimate, so the two can never disagree. */
export function recommendedPlan(sites: number): PlanId {
  const count = clampSites(sites);
  if (count <= SANDBOX_SITES) return 'sandbox';
  return count > ENTERPRISE_FROM ? 'enterprise' : 'ops';
}

export function operationsEstimate(sites: number, billing: Billing): Estimate {
  const count = clampSites(sites);
  const monthly = graduated(count);
  const total = billing === 'annual' ? Math.round(monthly * (1 - ANNUAL_DISCOUNT)) : monthly;
  return {
    sites: count,
    total,
    perSite: Math.round((total / count) * 100) / 100,
    saving: monthly - total,
    enterprise: recommendedPlan(count) === 'enterprise',
  };
}
