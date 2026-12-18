import { existsSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const sitesRoot = resolve(repoRoot, 'sites');

/** Site folders are lowercase slugs; folders starting with "_" hold shared gallery code. */
export function listSites() {
  return readdirSync(sitesRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && SLUG_PATTERN.test(entry.name))
    .map((entry) => entry.name)
    .filter((slug) => existsSync(resolve(sitesRoot, slug, 'index.html')))
    .sort();
}

/** Validates a slug typed on the command line and returns the site folder. */
export function requireSite(slug) {
  if (typeof slug !== 'string' || !SLUG_PATTERN.test(slug)) {
    throw new Error(`Expected a lowercase site slug such as "crema-lab", received "${slug ?? ''}"`);
  }
  const dir = resolve(sitesRoot, slug);
  if (!existsSync(dir)) {
    throw new Error(`Site folder not found: sites/${slug}`);
  }
  return dir;
}

/** Reads `--name value` and `--flag` options; everything else is positional. */
export function parseArgs(argv) {
  const options = {};
  const positional = [];
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (!arg.startsWith('--')) {
      positional.push(arg);
      continue;
    }
    const next = argv[i + 1];
    if (next === undefined || next.startsWith('--')) {
      options[arg.slice(2)] = true;
    } else {
      options[arg.slice(2)] = next;
      i += 1;
    }
  }
  return { options, positional };
}
