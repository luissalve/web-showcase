#!/usr/bin/env node
// Captures a site in desktop and mobile viewports while scrolling, and reports runtime problems.
//   node scripts/shots.mjs <slug> [--port 5191] [--max 10] [--poster] [--reduced-motion] [--only desktop|mobile] [--built]
// Screenshots go to shots/<slug>/ (ignored by git). --poster also writes sites/<slug>/poster.jpg.
// --built serves dist/ as it will be published, content security policy included; run `pnpm build` first.
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright-core';
import { createServer, preview } from 'vite';
import { parseArgs, repoRoot, requireSite } from './lib/sites.mjs';

const VIEWPORTS = {
  desktop: { width: 1440, height: 900, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
  mobile: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
};
// A fresh profile must not show autofill prompts over the page; WebGL runs on the software renderer when there is no GPU.
const CHROME_ARGS = [
  '--disable-features=AutofillAiWalletPrivatePasses,AutofillAmbientAutofill',
  '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist',
  '--hide-scrollbars',
];
const WARMUP_MS = 2500;
const SETTLE_MS = 1800;
const STEP_MS = 1100;

function toInt(value, fallback, min, max) {
  const parsed = Number.parseInt(String(value), 10);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

async function captureViewport(browser, name, url, outDir, options) {
  const viewport = VIEWPORTS[name];
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    deviceScaleFactor: viewport.deviceScaleFactor,
    isMobile: viewport.isMobile,
    hasTouch: viewport.hasTouch,
    reducedMotion: options.reducedMotion ? 'reduce' : 'no-preference',
  });
  const page = await context.newPage();
  const report = { viewport: name, consoleErrors: [], pageErrors: [], failedRequests: [], overflowX: [], shots: [] };

  page.on('console', (message) => {
    if (message.type() === 'error') report.consoleErrors.push(message.text().slice(0, 300));
  });
  page.on('pageerror', (error) => report.pageErrors.push(String(error).slice(0, 300)));
  page.on('requestfailed', (request) => {
    report.failedRequests.push(`${request.url().slice(0, 160)} (${request.failure()?.errorText ?? 'failed'})`);
  });
  page.on('response', (response) => {
    if (response.status() >= 400) report.failedRequests.push(`${response.url().slice(0, 160)} (${response.status()})`);
  });

  await page.goto(url, { waitUntil: 'load', timeout: 60_000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(SETTLE_MS);

  if (options.poster && name === 'desktop') {
    // A page that failed to load would replace a good poster with a picture of the failure.
    if (report.pageErrors.length + report.failedRequests.length === 0) {
      await page.screenshot({ path: options.posterPath, type: 'jpeg', quality: 84 });
      report.poster = options.posterPath;
    } else {
      report.posterSkipped = 'The page did not load cleanly, so poster.jpg was left as it was.';
    }
  }

  const metrics = await page.evaluate(() => ({
    scrollHeight: document.documentElement.scrollHeight,
    innerHeight: window.innerHeight,
  }));
  const step = Math.round(metrics.innerHeight * 0.85);
  const positions = [];
  for (let y = 0; y < metrics.scrollHeight - 1 && positions.length < options.max; y += step) positions.push(y);
  const last = Math.max(0, metrics.scrollHeight - metrics.innerHeight);
  if (positions.length < options.max && positions[positions.length - 1] < last - 40) positions.push(last);
  report.pageHeight = metrics.scrollHeight;
  report.truncated = positions.length >= options.max && positions[positions.length - 1] < last - 40;

  for (const [index, y] of positions.entries()) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
    await page.waitForTimeout(index === 0 ? 200 : STEP_MS);
    const file = `${name}-${String(index).padStart(2, '0')}.png`;
    await page.screenshot({ path: resolve(outDir, file) });
    report.shots.push(file);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (overflow > 1) report.overflowX.push({ y, overflowPx: overflow });
  }

  report.imagesWithoutAlt = await page.evaluate(
    () => [...document.querySelectorAll('img:not([alt])')].map((image) => image.currentSrc.slice(-80)).slice(0, 10),
  );
  report.unlabelledButtons = await page.evaluate(
    () =>
      [...document.querySelectorAll('button, a[href]')]
        .filter((el) => !(el.textContent ?? '').trim() && !el.getAttribute('aria-label') && !el.getAttribute('title'))
        .map((el) => el.outerHTML.slice(0, 120))
        .slice(0, 10),
  );
  await context.close();
  return report;
}

async function main() {
  const { options, positional } = parseArgs(process.argv.slice(2));
  const slug = positional[0];
  const siteDir = requireSite(slug);
  const port = toInt(options.port, 5191, 1024, 65535);
  const max = toInt(options.max, 10, 1, 24);
  const names = options.only ? [String(options.only)] : ['desktop', 'mobile'];
  for (const name of names) {
    if (!Object.hasOwn(VIEWPORTS, name)) throw new Error(`--only must be "desktop" or "mobile"`);
  }
  const built = Boolean(options.built);
  if (built && !existsSync(resolve(repoRoot, 'dist', slug, 'index.html'))) {
    throw new Error(`dist/${slug}/index.html is missing: run \`pnpm build\` before --built`);
  }

  const suffix = `${built ? '-built' : ''}${options['reduced-motion'] ? '-reduced' : ''}`;
  const outDir = resolve(repoRoot, 'shots', `${slug}${suffix}`);
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });

  const address = { port, strictPort: true, host: '127.0.0.1' };
  let closeServer;
  if (built) {
    const server = await preview({ preview: address, logLevel: 'error' });
    closeServer = () => server.close();
  } else {
    // SITE gives this server its own dependency cache (see vite.config.ts).
    process.env.SITE = slug;
    const server = await createServer({ server: address, logLevel: 'error' });
    await server.listen();
    closeServer = () => server.close();
  }
  const url = `http://127.0.0.1:${port}/${slug}/`;
  let browser;
  try {
    browser = await chromium.launch({ channel: 'chrome', headless: true, args: CHROME_ARGS });
  } catch (error) {
    await closeServer();
    throw new Error(`Could not start Google Chrome, which this script drives. Install it and try again.\n${error instanceof Error ? error.message : error}`);
  }

  const reports = [];
  try {
    // First visit lets Vite discover and pre-bundle dependencies, so the captures below never catch a reload.
    const warmup = await browser.newPage();
    await warmup.goto(url, { waitUntil: 'load', timeout: 60_000 });
    await warmup.waitForTimeout(WARMUP_MS);
    await warmup.close();

    for (const name of names) {
      reports.push(
        await captureViewport(browser, name, url, outDir, {
          max,
          poster: Boolean(options.poster),
          posterPath: resolve(siteDir, 'poster.jpg'),
          reducedMotion: Boolean(options['reduced-motion']),
        }),
      );
    }
  } finally {
    await browser.close();
    await closeServer();
  }

  writeFileSync(resolve(outDir, 'report.json'), `${JSON.stringify({ slug, url, reports }, null, 2)}\n`, 'utf8');
  let total = 0;
  for (const report of reports) {
    const problems =
      report.consoleErrors.length + report.pageErrors.length + report.failedRequests.length + report.overflowX.length;
    total += problems;
    console.log(
      `${report.viewport}: ${report.shots.length} shots, page ${report.pageHeight}px, ${problems} problem(s)` +
        (report.truncated ? ' (stopped at --max before the end of the page)' : ''),
    );
    if (report.posterSkipped) console.log(`  ${report.posterSkipped}`);
  }
  console.log(`Saved to ${outDir}`);
  if (total > 0) {
    console.error(`${total} problem(s) found: see ${resolve(outDir, 'report.json')}`);
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
