import { resolve } from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import type { Plugin } from 'vite';
import { listSites, repoRoot, sitesRoot, SLUG_PATTERN } from './scripts/lib/sites.mjs';

/** Build a single site with `SITE=<slug>`; without it, build the gallery and every site. */
const only = process.env.SITE?.trim() || undefined;
if (only && !SLUG_PATTERN.test(only)) {
  throw new Error(`SITE must be a lowercase slug, received "${only}"`);
}

const slugs = listSites().filter((slug) => !only || slug === only);

if (only && slugs.length === 0) {
  throw new Error(`No site found at sites/${only}/index.html`);
}

const input: Record<string, string> = Object.fromEntries(
  slugs.map((slug) => [slug, resolve(sitesRoot, slug, 'index.html')]),
);
if (!only) {
  input.gallery = resolve(sitesRoot, 'index.html');
}

/**
 * Built pages may load only their own files and may send nothing anywhere: no connections, no form posts, no plugins.
 * Style sheets come from the site's own files only. Inline style attributes stay allowed because the sites animate
 * with them, and images may come from data and blob URLs because some illustrations are drawn to an image in the
 * browser. `tests/contract.test.mjs` holds its own copy of this list: loosen one and the other fails.
 */
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "style-src-attr 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'none'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

const FONT_FILE = /\.(?:woff2?|ttf|otf)$/i;

/** Adds the policy to every built page. The dev server is left alone: hot reload needs an inline script and a socket. */
function contentSecurityPolicy(): Plugin {
  return {
    name: 'showcase-content-security-policy',
    apply: 'build',
    transformIndexHtml: () => [
      {
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: CONTENT_SECURITY_POLICY },
        injectTo: 'head-prepend',
      },
    ],
  };
}

export default defineConfig({
  root: sitesRoot,
  // Relative URLs keep every page working under any GitHub Pages sub-path.
  base: './',
  // Third-party licence texts, copied to the root of the built site.
  publicDir: resolve(repoRoot, 'public'),
  // One cache per site, so two dev servers started for different sites never share a dependency cache.
  cacheDir: resolve(repoRoot, 'node_modules', only ? `.vite-${only}` : '.vite'),
  plugins: [react(), tailwindcss(), contentSecurityPolicy()],
  build: {
    outDir: resolve(repoRoot, only ? `.tmp/dist-${only}` : 'dist'),
    emptyOutDir: true,
    target: 'es2022',
    // Small font subsets would otherwise be inlined as data URLs, which the policy above does not let a page load.
    assetsInlineLimit: (file) => (FONT_FILE.test(file) ? false : undefined),
    // The licence of every library bundled into the scripts, published beside the other licence texts. The default
    // location is a dot folder, which the Pages upload leaves out.
    license: { fileName: 'licenses/libraries.md' },
    chunkSizeWarningLimit: 900,
    rolldownOptions: { input },
  },
  server: { host: '127.0.0.1', port: Number(process.env.PORT) || 5180 },
  preview: { host: '127.0.0.1', port: Number(process.env.PORT) || 5190 },
});
