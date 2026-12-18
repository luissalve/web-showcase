#!/usr/bin/env node
// Type-checks the gallery and every site, or only the slugs passed as arguments.
//   node scripts/typecheck.mjs            -> everything
//   node scripts/typecheck.mjs crema-lab  -> one site
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { listSites, repoRoot, requireSite } from './lib/sites.mjs';

const requested = process.argv.slice(2);
const projects = [];

try {
  if (requested.length === 0) {
    projects.push('tsconfig.json', 'sites/_gallery/tsconfig.json');
    for (const slug of listSites()) projects.push(`sites/${slug}/tsconfig.json`);
  } else {
    for (const slug of requested) {
      requireSite(slug);
      projects.push(`sites/${slug}/tsconfig.json`);
    }
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}

const tsc = resolve(repoRoot, 'node_modules', 'typescript', 'bin', 'tsc');
let failed = 0;

for (const project of projects) {
  if (!existsSync(resolve(repoRoot, project))) {
    console.error(`Missing ${project}`);
    failed += 1;
    continue;
  }
  const result = spawnSync(process.execPath, [tsc, '--noEmit', '-p', project], {
    cwd: repoRoot,
    stdio: 'inherit',
  });
  if (result.status !== 0) failed += 1;
  console.log(`${result.status === 0 ? 'ok  ' : 'FAIL'} ${project}`);
}

process.exit(failed === 0 ? 0 : 1);
