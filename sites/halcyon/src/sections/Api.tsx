import { Eyebrow } from '../components/Eyebrow.tsx';
import { Reveal } from '../components/Reveal.tsx';
import { CodePanel } from './api/CodePanel.tsx';
import { RuleBuilder } from './api/RuleBuilder.tsx';

export function Api() {
  return (
    <section id="api" className="relative bg-lifted py-16 min-[901px]:py-24" aria-labelledby="api-title">
      <div className="shell">
        <Reveal className="max-w-[820px]">
          <Eyebrow index="03" label="Wire it in" />
          <h2 id="api-title" className="mt-5 text-[clamp(44px,5.2vw,76px)] leading-[0.98]">
            Wire it in.<br /> <em className="text-accent">One request, one number.</em>
          </h2>
          <p className="mt-6 max-w-[560px] text-[17px] leading-relaxed text-muted">
            Ask for a site and get its score, the next six hours and the 48 h peak. Or skip polling: write a rule and
            let a webhook tell dispatch.
          </p>
        </Reveal>

        <Reveal delay={0.1} className="mt-14 grid items-stretch gap-6 min-[1000px]:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          <CodePanel />
          <RuleBuilder />
        </Reveal>
      </div>
    </section>
  );
}
