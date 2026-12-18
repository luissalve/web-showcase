#!/usr/bin/env node
// Builds one site in isolation: node scripts/build-site.mjs <slug>
// Output goes to .tmp/dist-<slug>, so work in progress elsewhere cannot break this build.
import { build } from 'vite';
import { requireSite } from './lib/sites.mjs';

const slug = process.argv[2];

try {
  requireSite(slug);
  process.env.SITE = slug;
  await build();
  console.log(`\nBuilt sites/${slug} -> .tmp/dist-${slug}`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
