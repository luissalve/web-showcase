import type { SiteEntry } from './catalog.ts';

type SiteCardProps = {
  site: SiteEntry;
  index: number;
};

function Fact({ label, children }: { label: string; children: string }) {
  return (
    <div className="grid grid-cols-[6.5rem_1fr] gap-3 border-t border-rule py-2.5">
      <dt className="label pt-0.5">{label}</dt>
      <dd className="text-[0.9375rem] leading-snug">{children}</dd>
    </div>
  );
}

export function SiteCard({ site, index }: SiteCardProps) {
  const number = String(index + 1).padStart(2, '0');
  const backdrop = site.palette[0] ?? '#e9e3d7';

  return (
    <article className="group grid gap-x-10 gap-y-8 py-10 lg:grid-cols-12 lg:py-16">
      {/* The picture is a second way in for pointer users. The heading link is the one keyboards and readers get. */}
      <a
        href={site.href}
        tabIndex={-1}
        aria-hidden="true"
        className="relative block self-start overflow-hidden rounded-[6px] lg:sticky lg:top-8 lg:col-span-7"
        style={{ backgroundColor: backdrop }}
      >
        {site.poster ? (
          <img
            src={site.poster}
            alt=""
            width={1440}
            height={900}
            loading={index === 0 ? 'eager' : 'lazy'}
            decoding="async"
            className="aspect-[16/10] w-full object-cover object-top transition-transform duration-700 ease-out-quint group-hover:scale-[1.025]"
          />
        ) : (
          <div className="flex aspect-[16/10] items-end p-6 text-3xl font-semibold">{site.name}</div>
        )}
      </a>

      <div className="flex flex-col lg:col-span-5">
        <p className="label">
          {number} · {site.industry}
        </p>
        <h2 className="mt-3 text-[clamp(2rem,3.6vw,3.5rem)] leading-none font-semibold tracking-[-0.03em]">
          <a href={site.href} className="hover:underline hover:decoration-2 hover:underline-offset-[0.14em]">
            {site.name}
          </a>
        </h2>
        <p className="mt-4 max-w-[46ch] text-lg leading-snug text-ink-soft">{site.summary}</p>

        <ul aria-label={`${site.name} colour palette`} className="mt-6 flex gap-1.5">
          {site.palette.map((colour) => (
            <li
              key={colour}
              title={colour}
              className="h-7 w-7 rounded-full ring-1 ring-rule ring-inset"
              style={{ backgroundColor: colour }}
            >
              <span className="sr-only">{colour}</span>
            </li>
          ))}
        </ul>

        <dl className="mt-6 border-b border-rule">
          <Fact label="Style">{site.style.join(' · ')}</Fact>
          <Fact label="Type">{site.fonts.join(' · ')}</Fact>
          <Fact label="Motion">{site.reactBits.join(' · ')}</Fact>
          <Fact label="Hero from">{`${site.credits.template.name}, ${site.credits.template.by}`}</Fact>
        </dl>

        <ul className="mt-6 space-y-1.5 text-[0.9375rem] leading-snug text-ink-soft">
          {site.highlights.map((highlight) => (
            <li key={highlight} className="grid grid-cols-[1.25rem_1fr]">
              <span aria-hidden="true">+</span>
              <span>{highlight}</span>
            </li>
          ))}
        </ul>

        <p className="mt-auto flex flex-wrap items-center gap-x-8 gap-y-3 pt-8">
          <a
            href={site.href}
            className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-[0.9375rem] font-medium text-paper transition-transform duration-300 ease-out-quint hover:-translate-y-0.5"
          >
            Open site <span aria-hidden="true">→</span>
          </a>
          <a href={site.sourceUrl} className="text-link text-[0.9375rem]">
            View source
          </a>
        </p>
      </div>
    </article>
  );
}
