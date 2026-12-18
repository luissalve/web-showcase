import { Eyebrow } from '../components/Eyebrow.tsx';
import { Reveal } from '../components/Reveal.tsx';

interface Question {
  q: string;
  a: string;
}

const QUESTIONS: readonly Question[] = [
  {
    q: 'Where does the data come from?',
    a: 'Three kinds of feed: geostationary and polar-orbit satellite imagery, ground radar sweeps, and surface stations from public networks and partner sites. In this concept none of them exist; the field you see is a periodic function computed in your browser.',
  },
  {
    q: 'How is the score built?',
    a: 'Each feed is regridded to 250 m around your site, weighted by how recent it is, and combined into a single value between 0 and 1. The same value drives the map, the forecast bars, the alert rule and the feed on this page.',
  },
  {
    q: 'What do LOW, WATCH and ACT mean?',
    a: 'LOW is below 0.45: carry on. WATCH is 0.45 up to 0.70: someone should look at the next six hours. ACT is 0.70 and above: the conditions that have closed sites before, so start the plan now. The colours teal, amber and orange are used for these three words only.',
  },
  {
    q: 'How fast is a response?',
    a: 'The design target is a median of 120 ms from request to JSON, with scores refreshed every five minutes when radar is available. These are targets for the concept, not measurements.',
  },
  {
    q: 'Can I trigger my own alerts?',
    a: 'Yes. A rule combines a threshold and a hold time, for example “at or above 0.70 for 3 h”, and posts to your webhook when it is met. The rule builder above shows how many hours of the next 48 would trigger it.',
  },
  {
    q: 'What does this concept site not do?',
    a: 'It issues no account, key or forecast, sends nothing to any server and stores nothing. Buttons that would need a backend open a note saying so. The sites, places and numbers are invented.',
  },
];

export function Faq() {
  return (
    <section id="questions" className="relative border-t border-line bg-night py-16 min-[901px]:py-24" aria-labelledby="faq-title">
      <div className="shell grid gap-12 min-[1000px]:grid-cols-[1fr_1.4fr] min-[1000px]:gap-24">
        <Reveal className="min-[1000px]:sticky min-[1000px]:top-24 min-[1000px]:self-start">
          <Eyebrow index="07" label="Questions" />
          <h2 id="faq-title" className="mt-5 text-[clamp(40px,4.2vw,60px)] leading-[1]">
            Six honest answers.
          </h2>
          <p className="mt-5 max-w-[340px] text-[15.5px] leading-relaxed text-muted">
            What the data is, how the score is built, and what this concept site does not do.
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          {QUESTIONS.map((item, index) => (
            <details key={item.q} className="faq group border-t border-line last:border-b" open={index === 0}>
              <summary className="flex min-h-[72px] cursor-pointer items-center justify-between gap-6 py-5 text-left">
                <h3 className="!font-sans text-[18px] font-medium leading-snug tracking-[-0.005em]">{item.q}</h3>
                <span className="plus relative block h-4 w-4 shrink-0" aria-hidden="true">
                  <span className="absolute left-0 top-[7px] h-0.5 w-4 bg-ink" />
                  <span className="absolute left-[7px] top-0 h-4 w-0.5 bg-ink" />
                </span>
              </summary>
              <p className="max-w-[620px] pb-7 text-[16px] leading-relaxed text-muted">{item.a}</p>
            </details>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
