// Contract every site in the catalog has to meet. Run `pnpm build` first: some checks read dist/.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, extname, join, relative, resolve } from 'node:path';
import { describe, it } from 'node:test';
import { listSites, repoRoot, sitesRoot } from '../scripts/lib/sites.mjs';

const MIN_SITES = 2;
const MIN_REACT_BITS = 4;
const MAX_SOURCE_LINES = 800;
const MAX_PIXEL_RATIO = 2;
const HEX = /^#[0-9a-fA-F]{6}$/;
const TEXT_EXTENSIONS = new Set(['.ts', '.tsx', '.css', '.html', '.json', '.md', '.js', '.mjs', '.svg']);
// Template previews, reference media and prompt text stay on their vendor's servers.
const FORBIDDEN_HOSTS = ['r2.motionsites.co', 'cloudfront.net'];
// Hosts a built page may name. Links are followed only when the visitor clicks them; the rest never load anything:
// XML namespaces, URLs inside library error messages and licence comments. Names under .example are reserved for docs.
const LINK_HOSTS = ['motionsites.co', 'reactbits.dev', 'github.com'];
const INERT_HOSTS = ['www.w3.org', 'react.dev', 'gsap.com'];
const ALLOWED_HOSTS = new Set([...LINK_HOSTS, ...INERT_HOSTS]);
// The whole policy of a built page, directive by directive. It is written out here on purpose, not imported from the
// build: a wider source list, an extra directive or a missing one in vite.config.ts has to fail this file.
const POLICY = {
  'default-src': ["'self'"],
  'script-src': ["'self'"],
  'style-src': ["'self'"],
  'style-src-attr': ["'unsafe-inline'"],
  'img-src': ["'self'", 'data:', 'blob:'],
  'font-src': ["'self'"],
  'connect-src': ["'none'"],
  'object-src': ["'none'"],
  'base-uri': ["'none'"],
  'form-action': ["'none'"],
};
// Runtime packages whose code reaches the bundle under another package's name.
const BUNDLED_AS = { motion: 'framer-motion' };
// What a build is made from. A file here that is newer than the build means the checks below read an old dist/.
const BUILD_INPUTS = ['sites', 'public', 'vite.config.ts', 'package.json', 'pnpm-lock.yaml'];
const CREDIT_LINK = /Template by[\s\S]{0,240}?<a\b[^>]*href=["']https:\/\/motionsites\.co\/?["']/i;
const REDUCED_MOTION_CSS = /@media[^{]*\(prefers-reduced-motion:\s*reduce\)/;
const REDUCED_MOTION_JS = /matchMedia\(\s*['"`]?[^)]*prefers-reduced-motion|['"`]\(prefers-reduced-motion:\s*reduce\)['"`]/;
const VISIBILITY = /visibilitychange|document\.hidden|visibilityState/;

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

function readText(files) {
  return files
    .filter((file) => TEXT_EXTENSIONS.has(extname(file)))
    .map((file) => ({ file, text: readFileSync(file, 'utf8') }));
}

/** Source without comments, so a rule cannot be met by a remark about it. */
function stripComments(text) {
  return text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
}

function shippedReactBits(srcDir) {
  const dir = resolve(srcDir, 'reactbits');
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((file) => file.endsWith('.tsx'))
    .map((file) => file.replace(/\.tsx$/, ''));
}

/**
 * Every host a text names in an absolute URL, read the way a browser reads it: in `https://github.com@evil.test/` the
 * host is evil.test. A URL that cannot be read is returned whole, so it shows up as unknown instead of slipping by.
 */
function externalHosts(text) {
  return [...text.matchAll(/\b(?:https?|wss?):\/\/[^\s"'`<>\\)]+/g)].map((match) => {
    try {
      return new URL(match[0]).hostname.toLowerCase();
    } catch {
      return match[0];
    }
  });
}

/** A policy as a map from directive to its sources. */
function parsePolicy(text) {
  return Object.fromEntries(
    text
      .split(';')
      .map((directive) => directive.trim().split(/\s+/))
      .filter(([name]) => name)
      .map(([name, ...sources]) => [name, sources]),
  );
}

/** True when the character at `index` sits inside the argument list of a call to `callee`, at any depth. */
function insideCall(text, index, callee) {
  let depth = 0;
  for (let at = index - 1; at >= 0; at -= 1) {
    const char = text[at];
    if (char === ')') depth += 1;
    else if (char === '(') {
      if (depth > 0) depth -= 1;
      else if (text.slice(0, at).endsWith(callee)) return true;
    } else if (char === ';' && depth === 0) return false;
  }
  return false;
}

/** The most recently changed file under a path that a build reads; tests and notes are not part of a build. */
function newestChange(path) {
  const stats = statSync(path);
  if (!stats.isDirectory()) return { file: path, time: stats.mtimeMs };
  return walk(path)
    .filter((file) => !file.endsWith('.test.ts') && extname(file) !== '.md')
    .map((file) => ({ file, time: statSync(file).mtimeMs }))
    .reduce((newest, entry) => (entry.time > newest.time ? entry : newest), { file: path, time: 0 });
}

const isAllowedHost = (host) => ALLOWED_HOSTS.has(host) || host.endsWith('.example');
const label = (file) => relative(repoRoot, file).replaceAll('\\', '/');

const sites = listSites();
const distDir = resolve(repoRoot, 'dist');
const builtPages = [resolve(distDir, 'index.html'), ...sites.map((slug) => resolve(distDir, slug, 'index.html'))];

describe('catalog', () => {
  it(`has at least ${MIN_SITES} sites`, () => {
    assert.ok(sites.length >= MIN_SITES, `found ${sites.length} site(s) in sites/`);
  });

  it('gallery is built', () => {
    assert.ok(existsSync(resolve(distDir, 'index.html')), 'dist/index.html is missing, run `pnpm build`');
  });

  it('site order values are unique', () => {
    const orders = sites.map((slug) => JSON.parse(readFileSync(resolve(sitesRoot, slug, 'site.json'), 'utf8')).order);
    assert.equal(new Set(orders).size, orders.length, `duplicate "order" values: ${orders.join(', ')}`);
  });

  it('is built from the sources as they are now', () => {
    const builtAt = existsSync(builtPages[0]) ? statSync(builtPages[0]).mtimeMs : 0;
    assert.ok(builtAt > 0, 'dist/index.html is missing, run `pnpm build`');
    const newest = BUILD_INPUTS.map((input) => newestChange(resolve(repoRoot, input))).reduce((a, b) => (b.time > a.time ? b : a));
    assert.ok(newest.time <= builtAt, `${label(newest.file)} changed after dist/ was built, run \`pnpm build\``);
  });

  it('every built page carries the whole policy, ahead of anything it loads', () => {
    for (const page of builtPages) {
      assert.ok(existsSync(page), `${label(page)} is missing, run \`pnpm build\``);
      const html = readFileSync(page, 'utf8');
      const meta = html.match(/<meta[^>]+http-equiv="Content-Security-Policy"[^>]+content="([^"]+)"/i);
      assert.ok(meta, `${label(page)} has no policy`);
      // The build writes the quotes inside the attribute as character references; the browser reads them back as quotes.
      assert.deepEqual(parsePolicy(meta[1].replaceAll('&#39;', "'")), POLICY, `${label(page)}: the policy is not the agreed one`);
      const firstLoad = html.search(/<(?:script|link|img|style)\b/i);
      assert.ok(firstLoad < 0 || meta.index < firstLoad, `${label(page)}: something loads before the policy is declared`);
      assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)[^>]*>/i, `${label(page)} has an inline script`);
      assert.doesNotMatch(html, /<(?:script|link|img|iframe|source|video|audio)[^>]+(?:src|href)=["'](?:[a-z]+:)?\/\//i, `${label(page)} loads from another host`);
    }
  });

  it('the built site names no host outside the allow-list', () => {
    assert.ok(existsSync(distDir), 'dist/ is missing, run `pnpm build`');
    const built = walk(distDir).filter((file) => ['.html', '.js', '.css'].includes(extname(file)));
    for (const file of built) {
      const unknown = [...new Set(externalHosts(readFileSync(file, 'utf8')))].filter((host) => !isAllowedHost(host));
      assert.deepEqual(unknown, [], `${label(file)} names ${unknown.join(', ')}`);
    }
  });

  it('serves fonts as files, because the policy does not let a page load one from a data URL', () => {
    const styles = walk(distDir).filter((file) => extname(file) === '.css');
    assert.ok(styles.length > 0, 'dist/ has no stylesheets, run `pnpm build`');
    for (const file of styles) {
      assert.doesNotMatch(readFileSync(file, 'utf8'), /url\(\s*["']?data:(?:font|application\/font)/i, `${label(file)} inlines a font`);
    }
  });

  it('ships the licence texts of the third-party code and fonts it serves', () => {
    const licences = resolve(distDir, 'licenses');
    assert.ok(existsSync(resolve(licences, 'react-bits.txt')), 'dist/licenses/react-bits.txt is missing');
    assert.match(readFileSync(resolve(licences, 'react-bits.txt'), 'utf8'), /Commons Clause/);
    const fonts = existsSync(resolve(licences, 'fonts')) ? readdirSync(resolve(licences, 'fonts')) : [];
    const served = walk(resolve(distDir, 'assets')).filter((file) => extname(file) === '.woff2').map((file) => basename(file));
    for (const font of fonts) {
      assert.match(readFileSync(resolve(licences, 'fonts', font), 'utf8'), /SIL Open Font License/i, font);
    }
    for (const file of served) {
      assert.ok(fonts.some((font) => file.startsWith(font.replace(/\.txt$/, ''))), `no licence text for the font file ${file}`);
    }
  });

  it('ships the licence of every library bundled into its scripts', () => {
    const file = resolve(distDir, 'licenses', 'libraries.md');
    assert.ok(existsSync(file), 'dist/licenses/libraries.md is missing, run `pnpm build`');
    const text = readFileSync(file, 'utf8');
    const { dependencies } = JSON.parse(readFileSync(resolve(repoRoot, 'package.json'), 'utf8'));
    // Font packages are covered by the check above. A library listed here and absent from the bundle is unused: drop it.
    for (const name of Object.keys(dependencies).filter((dependency) => !dependency.startsWith('@fontsource'))) {
      const bundled = BUNDLED_AS[name] ?? name;
      assert.ok(text.includes(`\n## ${bundled} - `), `${name} is a dependency, but dist/licenses/libraries.md has no licence for ${bundled}`);
    }
    assert.match(text, /Permission is hereby granted, free of charge/, 'the licence texts themselves are missing');
  });
});

for (const slug of sites) {
  const siteDir = resolve(sitesRoot, slug);
  const srcDir = resolve(siteDir, 'src');
  const sourceFiles = existsSync(srcDir) ? walk(srcDir) : [];
  const sources = readText([...sourceFiles, resolve(siteDir, 'index.html')].filter((file) => existsSync(file)));
  const ownSources = sources.filter(({ file }) => !file.includes(`${join('src', 'reactbits')}`));
  const ownCode = ownSources
    .filter(({ file }) => ['.ts', '.tsx'].includes(extname(file)) && !file.endsWith('.test.ts'))
    .map(({ file, text }) => ({ file, text: stripComments(text) }));
  const ownCss = ownSources.filter(({ file }) => extname(file) === '.css').map(({ file, text }) => ({ file, text: stripComments(text) }));
  // Everything that runs in the page: the site's own code and the React Bits components copied into it.
  const shippedCode = sources
    .filter(({ file }) => ['.ts', '.tsx'].includes(extname(file)) && !file.endsWith('.test.ts'))
    .map(({ file, text }) => ({ file, text: stripComments(text) }));

  describe(`site: ${slug}`, () => {
    it('has the required files', () => {
      const required = ['index.html', 'site.json', 'README.md', 'poster.jpg', 'favicon.svg', 'tsconfig.json', 'src/main.tsx', 'src/styles.css'];
      for (const file of required) {
        assert.ok(existsSync(resolve(siteDir, file)), `sites/${slug}/${file} is missing`);
      }
    });

    it('describes itself in site.json', () => {
      const meta = JSON.parse(readFileSync(resolve(siteDir, 'site.json'), 'utf8'));
      assert.equal(meta.slug, slug);
      for (const key of ['name', 'tagline', 'industry', 'summary']) {
        assert.equal(typeof meta[key], 'string', `${key} must be a string`);
        assert.ok(meta[key].trim().length > 2, `${key} is empty`);
      }
      assert.ok(Number.isInteger(meta.order), 'order must be an integer');
      for (const key of ['style', 'fonts', 'stack', 'reactBits', 'highlights']) {
        assert.ok(Array.isArray(meta[key]) && meta[key].length > 0, `${key} must be a non-empty array`);
      }
      assert.ok(meta.palette.length >= 3 && meta.palette.length <= 6, 'palette needs 3 to 6 colours');
      for (const colour of meta.palette) assert.match(colour, HEX);
      assert.ok(meta.highlights.length >= 3, 'list at least three highlights');
      assert.equal(typeof meta.credits?.template?.name, 'string');
      assert.match(meta.credits.template.url, /^https:\/\/motionsites\.co\//);
    });

    it('ships every React Bits component it lists, and lists every one it ships', () => {
      const meta = JSON.parse(readFileSync(resolve(siteDir, 'site.json'), 'utf8'));
      const shipped = shippedReactBits(srcDir);
      assert.deepEqual([...meta.reactBits].sort(), shipped.sort());
      assert.ok(shipped.length >= MIN_REACT_BITS, `use at least ${MIN_REACT_BITS} React Bits components`);
    });

    it('imports every React Bits component it ships', () => {
      const own = ownSources.map(({ text }) => text).join('\n');
      for (const name of shippedReactBits(srcDir)) {
        assert.match(own, new RegExp(`reactbits/${name}(\\.tsx)?['"]`), `${name} is copied but never imported`);
      }
    });

    it('keeps the React Bits licence header on every copied file, and no remote media in them', () => {
      const copied = sources.filter(({ file }) => file.includes(`${join('src', 'reactbits')}`));
      for (const { file, text } of copied) {
        assert.match(text.slice(0, 300), /React Bits[^\n]*MIT \+ Commons Clause/, `${label(file)} lost its licence header`);
        const hosts = externalHosts(text).filter((host) => !isAllowedHost(host));
        assert.deepEqual(hosts, [], `${label(file)} names ${hosts.join(', ')}`);
      }
    });

    it('credits the template with a link in the page and keeps vendor media out', () => {
      const credited = ownCode.some(({ text }) => CREDIT_LINK.test(text));
      assert.ok(credited, 'no "Template by" line with a link to https://motionsites.co was found in the site code');
      for (const { file, text } of sources) {
        for (const host of FORBIDDEN_HOSTS) {
          assert.ok(!text.includes(host), `${label(file)} references ${host}`);
        }
      }
    });

    it('honours reduced motion in its styles and in its scripts', () => {
      assert.ok(ownCss.some(({ text }) => REDUCED_MOTION_CSS.test(text)), 'no @media (prefers-reduced-motion: reduce) rule in the site CSS');
      assert.ok(ownCode.some(({ text }) => REDUCED_MOTION_JS.test(text)), 'no script reads the prefers-reduced-motion media query');
    });

    it('pauses its animation loops off screen and in a hidden tab', () => {
      const loops = ownCode.filter(({ text }) => /requestAnimationFrame\(/.test(text));
      if (loops.length === 0) return;
      assert.ok(ownCode.some(({ text }) => /IntersectionObserver/.test(text)), 'animation loops run but nothing watches the viewport');
      assert.ok(ownCode.some(({ text }) => VISIBILITY.test(text)), 'animation loops run but nothing watches tab visibility');
    });

    it(`caps the device pixel ratio at ${MAX_PIXEL_RATIO} wherever it reads it`, () => {
      for (const { file, text } of ownCode) {
        for (const read of text.matchAll(/devicePixelRatio/g)) {
          assert.ok(insideCall(text, read.index, 'Math.min'), `${label(file)} reads devicePixelRatio outside a Math.min(...) cap`);
        }
      }
    });

    it('never posts data and stores nothing, in its own code and in the components copied into it', () => {
      for (const { file, text } of shippedCode) {
        const where = label(file);
        assert.doesNotMatch(text, /<form[^>]+action=/i, `${where}: forms must not have an action`);
        assert.doesNotMatch(text, /\b(sendBeacon|XMLHttpRequest|WebSocket|EventSource)\b/, `${where}: no network submissions in a concept site`);
        assert.doesNotMatch(text, /\bfetch\(\s*['"`]https?:/, `${where}: no calls to external services`);
        assert.doesNotMatch(text, /\b(localStorage|sessionStorage|indexedDB)\b|document\.cookie/, `${where}: a concept site stores nothing`);
        assert.doesNotMatch(text, /dangerouslySetInnerHTML|\.innerHTML\s*=|\beval\(|new Function\(/, `${where}: no HTML or code built from strings`);
      }
    });

    it('opens new tabs without handing them the opener', () => {
      // Counted per file, not tag by tag: an arrow function inside a tag would end a tag-shaped pattern too early.
      for (const { file, text } of shippedCode) {
        const opened = text.match(/target=\{?["']_blank["']\}?/g) ?? [];
        const guarded = text.match(/rel=\{?["'][^"']*\bnoopener\b[^"']*["']\}?/g) ?? [];
        assert.ok(guarded.length >= opened.length, `${label(file)}: ${opened.length} link(s) open a new tab, ${guarded.length} carry rel="noopener"`);
      }
    });

    it('tests the logic in src/lib', () => {
      const libDir = resolve(srcDir, 'lib');
      if (!existsSync(libDir)) return;
      const modules = readdirSync(libDir).filter((file) => file.endsWith('.ts') && !file.endsWith('.test.ts') && !file.endsWith('.d.ts'));
      for (const file of modules) {
        const test = file.replace(/\.ts$/, '.test.ts');
        assert.ok(existsSync(resolve(libDir, test)), `sites/${slug}/src/lib/${file} has no ${test}`);
      }
    });

    it('keeps source files focused', () => {
      for (const { file, text } of ownSources) {
        const lines = text.split('\n').length;
        assert.ok(lines <= MAX_SOURCE_LINES, `${label(file)} has ${lines} lines (max ${MAX_SOURCE_LINES})`);
      }
    });

    it('explains its design in README.md', () => {
      const readme = readFileSync(resolve(siteDir, 'README.md'), 'utf8');
      assert.ok(readme.length > 600, 'README.md is too short to explain the design');
    });

    it('is built with a title, a description and a language', () => {
      const htmlPath = resolve(distDir, slug, 'index.html');
      assert.ok(existsSync(htmlPath), `dist/${slug}/index.html is missing, run \`pnpm build\``);
      const html = readFileSync(htmlPath, 'utf8');
      assert.match(html, /<html[^>]+lang="[a-z-]+"/i);
      assert.match(html, /<title>[^<]{8,}<\/title>/i);
      assert.match(html, /<meta[^>]+name="description"[^>]+content="[^"]{40,}"/i);
      assert.match(html, /<meta[^>]+name="viewport"/i);
      assert.ok(statSync(resolve(siteDir, 'poster.jpg')).size > 20_000, 'poster.jpg looks empty');
    });
  });
}
