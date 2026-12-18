#!/usr/bin/env node
// Copies React Bits components (TypeScript + Tailwind variant) into one site.
//   node scripts/rb-add.mjs <slug> <ComponentName> [<ComponentName> ...] [--update]
// Files land in sites/<slug>/src/reactbits/. A file that is already there is kept, because it may have been adjusted
// to the site; pass --update to replace it. React Bits is MIT + Commons Clause: the components ship as part of a
// website and are never republished as a library.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { repoRoot, requireSite } from './lib/sites.mjs';

const REGISTRY = 'https://reactbits.dev/r';
const NAME_PATTERN = /^[A-Za-z][A-Za-z0-9]{1,48}$/;
const SAFE_FILE = /^[A-Za-z0-9._-]+\.(tsx|ts|css)$/;
const RETRIES = 4;
const TIMEOUT_MS = 30_000;
const MAX_ENTRY_BYTES = 512 * 1024;
const MAX_FILES = 8;
// Things a copied component should not contain; each one is reported so the maintainer reads the file before using it.
// The list catches the plain cases only: it is a prompt to read the file, not a filter that makes reading unnecessary.
const REVIEW_PATTERNS = [
  [/\b(?:https?|wss?):\/\/(?!www\.w3\.org\/)[^\s'"`)]+/g, 'names a remote address'],
  [/\beval\(|\bFunction\(|\bimport\(/g, 'builds or loads code at run time'],
  [/\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource/g, 'talks to the network'],
  [/\blocation\s*(?:\.\w+\s*)?=(?!=)|\bwindow\.open\(|\bwindow\[/g, 'can send the visitor elsewhere, or reaches the window by a computed name'],
  [/document\.cookie|localStorage|sessionStorage|indexedDB/g, 'reads or writes browser storage'],
  [/dangerouslySetInnerHTML|\.innerHTML\s*=/g, 'builds HTML from a string'],
];

/** A registry answer is refused for good; anything else (a timeout, a dropped connection) is worth another try. */
class RegistryRefusal extends Error {}

async function fetchComponent(name) {
  const url = `${REGISTRY}/${name}-TS-TW.json`;
  let lastError;
  for (let attempt = 1; attempt <= RETRIES; attempt += 1) {
    try {
      // The registry answers directly. A redirect is refused for good: it is not followed, and trying again would not help.
      const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS), redirect: 'manual' });
      if (response.status >= 300 && response.status < 400) {
        throw new RegistryRefusal(`The registry redirected the request for ${name}; nothing was copied`);
      }
      if (response.status === 404) throw new RegistryRefusal(`"${name}" is not in the React Bits registry`);
      if (!response.ok) throw new Error(`Registry answered ${response.status} for ${name}`);
      const tooLarge = new RegistryRefusal(`Registry entry for ${name} is larger than ${MAX_ENTRY_BYTES} bytes`);
      if (Number(response.headers.get('content-length') ?? 0) > MAX_ENTRY_BYTES) throw tooLarge;
      const body = await response.text();
      if (Buffer.byteLength(body) > MAX_ENTRY_BYTES) throw tooLarge;
      return JSON.parse(body);
    } catch (error) {
      lastError = error;
      if (error instanceof RegistryRefusal || error instanceof SyntaxError) break;
      await new Promise((done) => setTimeout(done, 1500 * attempt));
    }
  }
  throw lastError;
}

/** Lists what a maintainer should look at in a copied file before it ships. */
function reviewNotes(content) {
  return REVIEW_PATTERNS.flatMap(([pattern, reason]) => {
    const found = [...new Set(content.match(pattern) ?? [])];
    return found.length > 0 ? [`${reason}: ${found.slice(0, 4).join(', ')}`] : [];
  });
}

function packageName(spec) {
  // "gsap@^3.13.0" -> "gsap", "@gsap/react@^2.1.2" -> "@gsap/react"
  const at = spec.lastIndexOf('@');
  return at > 0 ? spec.slice(0, at) : spec;
}

async function main() {
  const args = process.argv.slice(2);
  const update = args.includes('--update');
  const [slug, ...names] = args.filter((arg) => arg !== '--update');
  const siteDir = requireSite(slug);
  if (names.length === 0) throw new Error('Pass at least one component name, for example: SplitText');
  for (const name of names) {
    if (!NAME_PATTERN.test(name)) throw new Error(`Invalid component name "${name}"`);
  }

  const pkg = JSON.parse(readFileSync(resolve(repoRoot, 'package.json'), 'utf8'));
  const installed = new Set([...Object.keys(pkg.dependencies ?? {}), ...Object.keys(pkg.devDependencies ?? {})]);
  const targetDir = resolve(siteDir, 'src', 'reactbits');
  mkdirSync(targetDir, { recursive: true });

  const missing = new Set();
  let needsReview = false;
  for (const name of names) {
    const item = await fetchComponent(name);
    const files = Array.isArray(item.files) ? item.files : [];
    if (files.length === 0) throw new Error(`Registry entry for ${name} has no files`);
    if (files.length > MAX_FILES) throw new Error(`Registry entry for ${name} has ${files.length} files, more than ${MAX_FILES}`);

    for (const file of files) {
      const fileName = basename(String(file.path ?? ''));
      if (!SAFE_FILE.test(fileName) || typeof file.content !== 'string') {
        throw new Error(`Unexpected file in registry entry for ${name}: ${file.path}`);
      }
      const header = `// React Bits · ${name} · https://reactbits.dev · MIT + Commons Clause\n// Copied with scripts/rb-add.mjs. Used as part of this site, not redistributed as a library.\n`;
      const target = resolve(targetDir, fileName);
      const existed = existsSync(target);
      if (existed && !update) {
        console.log(`kept    sites/${slug}/src/reactbits/${fileName} (already there; pass --update to replace it)`);
        continue;
      }
      writeFileSync(target, header + file.content.replace(/^\uFEFF/, ''), 'utf8');
      console.log(`${existed ? 'updated' : 'added  '} sites/${slug}/src/reactbits/${fileName}`);
      for (const note of reviewNotes(file.content)) {
        console.log(`  review: ${fileName} ${note}`);
        needsReview = true;
      }
    }

    for (const spec of item.dependencies ?? []) {
      const dep = packageName(spec);
      if (!installed.has(dep)) missing.add(spec);
    }
  }

  console.log('\nCopied files are third-party code that will run in the site: read `git diff` before you commit them.');
  if (needsReview) {
    console.log('Check every line marked "review": a site loads nothing from another host and builds no code from strings.');
  }
  if (missing.size > 0) {
    console.log(`\nMissing packages (not installed in this repo): ${[...missing].join(', ')}`);
    console.log('Pick another component, or ask the maintainer to add the package.');
    process.exitCode = 2;
  } else {
    console.log('\nAll required packages are already installed.');
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
