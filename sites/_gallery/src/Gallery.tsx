import type { CSSProperties } from 'react';
import { AUTHOR_URL, industries, REPO_URL, sites } from './catalog.ts';
import { SiteCard } from './SiteCard.tsx';

function delay(index: number): CSSProperties {
  return { '--i': index } as CSSProperties;
}

export function Gallery() {
  return (
    <div className="mx-auto min-h-svh max-w-[1560px] px-5 sm:px-8 lg:px-14">
      <header className="flex items-center justify-between gap-6 border-b border-rule py-5">
        <p className="label text-ink">Web Showcase</p>
        <nav aria-label="Project links" className="flex items-center gap-6">
          <a className="label text-link hover:text-ink" href={REPO_URL}>
            Source
          </a>
          <a className="label text-link hover:text-ink" href={AUTHOR_URL}>
            Luis Monsalve
          </a>
        </nav>
      </header>

      <main>
        <section aria-labelledby="intro-title" className="grid gap-10 pt-14 pb-16 lg:grid-cols-12 lg:pt-24 lg:pb-24">
          <h1
            id="intro-title"
            className="rise text-[clamp(2.75rem,7.4vw,7rem)] leading-[0.94] font-semibold tracking-[-0.035em] text-balance lg:col-span-9"
            style={delay(0)}
          >
            Websites by industry, each with a voice of its own.
          </h1>
          <div className="rise flex flex-col justify-end gap-6 lg:col-span-3" style={delay(1)}>
            <p className="text-lg leading-snug text-ink-soft">
              Every site here answers a different brief: another trade, another palette, another way of moving. The
              brands are invented. The code is real and open.
            </p>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-3 border-t border-rule pt-5">
              <div>
                <dt className="label">Sites</dt>
                <dd className="mt-1 text-2xl font-medium tabular-nums">{String(sites.length).padStart(2, '0')}</dd>
              </div>
              <div>
                <dt className="label">Industries</dt>
                <dd className="mt-1 text-2xl font-medium tabular-nums">{String(industries.length).padStart(2, '0')}</dd>
              </div>
            </dl>
          </div>
        </section>

        <section aria-label="Sites" className="border-t border-ink">
          {sites.length === 0 ? (
            <p className="py-24 text-xl text-ink-soft">The first sites are being built. Check back soon.</p>
          ) : (
            <ol>
              {sites.map((site, index) => (
                <li key={site.slug} className="rise border-b border-rule" style={delay(index + 2)}>
                  <SiteCard site={site} index={index} />
                </li>
              ))}
            </ol>
          )}
        </section>
      </main>

      <footer className="grid gap-10 py-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 className="label text-ink">About this catalog</h2>
          <p className="mt-4 max-w-[52ch] leading-relaxed text-ink-soft">
            These are concept sites. No company shown here exists, nothing you type is sent anywhere and no order, booking
            or account is created. Each page lists the template its hero grew from and the components it uses.
          </p>
        </div>
        <div className="lg:col-span-4">
          <h2 className="label text-ink">Built with</h2>
          <p className="mt-4 max-w-[44ch] leading-relaxed text-ink-soft">
            React, TypeScript, Vite and Tailwind CSS. Hero concepts start from{' '}
            <a className="text-link text-ink" href="https://motionsites.co" target="_blank" rel="noopener">
              MotionSites
            </a>{' '}
            templates. Animated components come from{' '}
            <a className="text-link text-ink" href="https://reactbits.dev" target="_blank" rel="noopener">
              React Bits
            </a>
            , used here under{' '}
            <a className="text-link text-ink" href="./licenses/react-bits.txt">
              its licence
            </a>
            .
          </p>
        </div>
        <div className="lg:col-span-3 lg:text-right">
          <h2 className="label text-ink">Author</h2>
          <p className="mt-4 leading-relaxed text-ink-soft">
            <a className="text-link text-ink" href={AUTHOR_URL}>
              Luis Monsalve
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
