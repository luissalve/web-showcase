// Types for sites.mjs, so vite.config.ts can share the site list with the scripts.
export const SLUG_PATTERN: RegExp;
export const repoRoot: string;
export const sitesRoot: string;
export function listSites(): string[];
export function requireSite(slug: unknown): string;
export function parseArgs(argv: readonly string[]): {
  options: Record<string, string | true>;
  positional: string[];
};
