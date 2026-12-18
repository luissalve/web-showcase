import { useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { Eyebrow } from '../components/Eyebrow.tsx';
import { useConcept } from '../components/ConceptDialog.tsx';
import { useSettledAnnouncement } from '../components/hooks.ts';
import { Reveal } from '../components/Reveal.tsx';
import {
  ANNUAL_DISCOUNT,
  ENTERPRISE_FROM,
  MAX_SITES,
  SANDBOX_SITES,
  operationsEstimate,
  recommendedPlan,
} from '../lib/pricing.ts';
import type { Billing } from '../lib/pricing.ts';
import SpotlightCard from '../reactbits/SpotlightCard.tsx';

const ROW_LABELS = ['Sites', 'Horizon', 'Refresh', 'Webhook rules', 'Support'] as const;
const ANNOUNCE_MS = 900;
const SLIDER_TICKS = [1, 50, ENTERPRISE_FROM, MAX_SITES] as const;
const money = (value: number) => `$${value.toLocaleString('en-US')}`;

function Rows({ values }: { values: readonly string[] }) {
  return (
    <dl className="m-0 mt-8">
      {ROW_LABELS.map((label, index) => (
        <div key={label} className="flex min-h-[62px] items-center justify-between gap-4 border-t border-line py-3">
          <dt className="mono text-muted">{label}</dt>
          <dd className="m-0 text-right text-[14.5px]">{values[index]}</dd>
        </div>
      ))}
    </dl>
  );
}

function PickBadge({ on, fallback }: { on: boolean; fallback?: string }) {
  if (!on && !fallback) return <span className="mono invisible rounded-full px-3 py-1 !text-[11px]" aria-hidden="true">.</span>;
  return (
    <span
      className={`mono rounded-full px-3 py-1 !text-[11px] ${on ? 'bg-accent text-night' : 'border border-line text-muted'}`}
    >
      {on ? 'Recommended' : fallback}
    </span>
  );
}

function PlanHead({ id, name, picked, children }: { id: string; name: string; picked: boolean; children: ReactNode }) {
  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <h3 id={id} className="text-[40px] leading-none">
          {name}
        </h3>
        <PickBadge on={picked} />
      </div>
      {children}
    </>
  );
}

export function Pricing() {
  const concept = useConcept();
  const [sites, setSites] = useState(24);
  const [billing, setBilling] = useState<Billing>('annual');
  const quote = operationsEstimate(sites, billing);
  const fill = `${((sites - 1) / (MAX_SITES - 1)) * 100}%`;
  const recommended = recommendedPlan(sites);
  const announcement = useSettledAnnouncement(
    `${sites}|${billing}`,
    () =>
      quote.enterprise
        ? `${sites} sites: Enterprise is recommended. The list-rate floor is ${money(quote.total)} a month.`
        : `${sites} sites, billed ${billing === 'annual' ? 'annually' : 'monthly'}: ${money(quote.total)} a month.`,
    ANNOUNCE_MS,
  );

  return (
    <section id="pricing" className="relative bg-lifted py-16 min-[901px]:py-24" aria-labelledby="pricing-title">
      <div className="shell">
        <Reveal className="grid gap-8 min-[1000px]:grid-cols-[1fr_auto] min-[1000px]:items-end">
          <div>
            <Eyebrow index="06" label="Pricing" />
            <h2 id="pricing-title" className="mt-5 max-w-[760px] text-[clamp(44px,5.2vw,76px)] leading-[0.98]">
            Priced by the site.<br /> <em className="text-accent">Cheaper as you add them.</em>
            </h2>
          </div>
          <p className="max-w-[380px] text-[16px] leading-relaxed text-muted">
            Illustrative prices for a fictional product. Slide the estimate and see how the per-site rate falls.
          </p>
        </Reveal>

        <Reveal delay={0.05} className="mt-12 grid gap-6 rounded-2xl border border-line p-6 min-[1000px]:grid-cols-[1fr_auto] min-[1000px]:items-center min-[1000px]:gap-16 min-[1000px]:px-8">
          <div>
            <div className="flex items-baseline justify-between">
              <label htmlFor="sites" className="text-[14px] font-medium">
                Sites to monitor
              </label>
              <output htmlFor="sites" className="font-serif text-[34px] leading-none tabular-nums">
                {sites}
              </output>
            </div>
            <input
              id="sites"
              type="range"
              className="range mt-1"
              min={1}
              max={MAX_SITES}
              step={1}
              value={sites}
              style={{ '--fill': fill } as CSSProperties}
              onChange={(event) => setSites(Number(event.target.value))}
            />
            <div className="mono relative mx-[10px] h-5 !text-[11px] text-muted" aria-hidden="true">
              {SLIDER_TICKS.map((tick) => (
                <span
                  key={tick}
                  className="absolute top-0 -translate-x-1/2"
                  style={{ left: `${((tick - 1) / (MAX_SITES - 1)) * 100}%` }}
                >
                  {tick}
                </span>
              ))}
            </div>
          </div>
          <fieldset className="m-0 min-w-0 border-0 p-0 min-[1000px]:w-[340px]">
            <legend className="sr-only">Billing period</legend>
            <div className="box-border grid w-full min-w-0 grid-cols-2 rounded-full border border-line p-1">
              {(['monthly', 'annual'] as const).map((value) => (
                <label key={value} className="relative">
                  <input
                    type="radio"
                    name="billing"
                    value={value}
                    checked={billing === value}
                    onChange={() => setBilling(value)}
                    className="peer sr-only"
                  />
                  <span className="flex min-h-11 min-w-0 cursor-pointer whitespace-nowrap items-center justify-center gap-2 rounded-full px-4 text-[14px] text-muted transition-colors peer-checked:bg-ink peer-checked:text-night peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                    {value === 'monthly' ? 'Monthly' : `Annual · −${Math.round(ANNUAL_DISCOUNT * 100)}%`}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </Reveal>

        <Reveal delay={0.1} className="mt-12 grid gap-6 min-[1000px]:grid-cols-3 min-[1000px]:gap-0">
          <article className="order-2 p-2 min-[1000px]:order-none min-[1000px]:px-8 min-[1000px]:pb-2 min-[1000px]:pt-14" aria-labelledby="plan-sandbox">
            <PlanHead id="plan-sandbox" name="Sandbox" picked={recommended === 'sandbox'}>
              <p className="mt-6 font-serif text-[56px] leading-none">Free</p>
              <p className="mt-3 min-h-[66px] text-[14.5px] leading-relaxed text-muted">
                Try the field on {SANDBOX_SITES} sites. No card, no expiry.
              </p>
            </PlanHead>
            <button type="button" className={`btn mt-3 w-full ${recommended === 'sandbox' ? 'btn-amber' : 'btn-ghost'}`} onClick={() => concept.open('Start in the sandbox')}>
              Start in the sandbox
            </button>
            <Rows values={[`${SANDBOX_SITES}`, '48 hours', 'Hourly', '1 rule', 'Community forum']} />
          </article>

          <SpotlightCard
            className="order-1 rounded-2xl p-6 min-[1000px]:order-none min-[1000px]:-my-4 min-[1000px]:p-8 min-[1000px]:pb-6 min-[1000px]:pt-14"
            spotlightColor="#ffc982"
            intensity={0.2}
            spotlightSize={320}
            style={{ '--spotlight-card-surface': '#0f1726' } as CSSProperties}
          >
            <article aria-labelledby="plan-ops">
              <div className="flex items-start justify-between gap-3">
                <h3 id="plan-ops" className="text-[40px] leading-none">
                  Operations
                </h3>
                <PickBadge on={recommended === 'ops'} fallback="Estimate" />
              </div>
              <p className="mt-6 flex items-baseline gap-2">
                <span className="font-serif text-[56px] leading-none tabular-nums">{money(quote.total)}</span>
                <span className="text-[15px] text-muted">/ month{quote.enterprise ? ' and up' : ''}</span>
              </p>
              <p className="mt-3 min-h-[66px] text-[14.5px] leading-relaxed text-muted">
                {quote.enterprise
                  ? `${sites} sites is Enterprise territory. This is the list-rate floor; a real quote would be lower.`
                  : `${quote.sites} sites at a blended ${money(quote.perSite)} per site.${quote.saving > 0 ? ` Annual billing saves ${money(quote.saving)} a month.` : ''}`}
              </p>
              <button type="button" className={`btn mt-3 w-full ${recommended === 'ops' ? 'btn-amber' : 'btn-ghost'}`} onClick={() => concept.open('Request access')}>
                Request access
              </button>
              <Rows values={[`Up to ${ENTERPRISE_FROM}`, '10 days', '5 minutes', 'Unlimited, with hold times', 'On-call, 24 h']} />
            </article>
          </SpotlightCard>

          <article className="order-3 p-2 min-[1000px]:order-none min-[1000px]:px-8 min-[1000px]:pb-2 min-[1000px]:pt-14" aria-labelledby="plan-ent">
            <PlanHead id="plan-ent" name="Enterprise" picked={recommended === 'enterprise'}>
              <p className="mt-6 font-serif text-[56px] leading-none">Custom</p>
              <p className="mt-3 min-h-[66px] text-[14.5px] leading-relaxed text-muted">
                Over {ENTERPRISE_FROM} sites, private grids and a named engineer.
              </p>
            </PlanHead>
            <button type="button" className={`btn mt-3 w-full ${recommended === 'enterprise' ? 'btn-amber' : 'btn-ghost'}`} onClick={() => concept.open('Talk to the team')}>
              Talk to the team
            </button>
            <Rows values={[`Over ${ENTERPRISE_FROM}`, '10 days, 100 m grid', '1 minute', 'Unlimited, per region', 'Named engineer']} />
          </article>
        </Reveal>
        <p className="mt-10 text-[13px] text-faint">
          Concept pricing. Nothing here is charged, stored or sent; the estimate is computed in your browser.
        </p>
        <p className="sr-only" role="status" aria-live="polite">
          {announcement}
        </p>
      </div>
    </section>
  );
}
