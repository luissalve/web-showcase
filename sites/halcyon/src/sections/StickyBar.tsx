import { useEffect, useState } from 'react';
import { useConcept } from '../components/ConceptDialog.tsx';
import { NAV_LINKS, useMenu } from '../components/SiteMenu.tsx';
import { Logo } from '../components/Status.tsx';

const SHOW_BELOW_RATIO = 0.2;
const SLIDE_MS = 250;

/** A slim bar that arrives once the hero has mostly scrolled away, so the page always has a way back and a call to act. */
export function StickyBar() {
  const concept = useConcept();
  const menu = useMenu();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const hero = document.getElementById('top');
    if (!hero) return undefined;
    const observer = new IntersectionObserver((entries) => setShown(entries[entries.length - 1].intersectionRatio < SHOW_BELOW_RATIO), {
      threshold: [0, SHOW_BELOW_RATIO, 0.5, 1],
    });
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className="fixed inset-x-0 top-0 z-40 border-b border-line bg-night/80 backdrop-blur-[12px]"
      style={{
        transform: shown ? 'none' : 'translateY(-100%)',
        opacity: shown ? 1 : 0,
        visibility: shown ? 'visible' : 'hidden',
        transition: `transform ${SLIDE_MS}ms var(--ease-out-quart), opacity ${SLIDE_MS}ms ease-out, visibility 0s linear ${shown ? 0 : SLIDE_MS}ms`,
      }}
      inert={!shown}
    >
      <div className="gutter-x flex h-14 items-center justify-between px-[22px]">
        <a href="#top" className="inline-flex items-center gap-2.5 text-[16px] font-semibold tracking-tight" aria-label="Halcyon, back to top">
          <Logo size={24} />
          Halcyon
        </a>
        <nav aria-label="Sections" className="hidden items-center gap-8 min-[901px]:flex">
          {NAV_LINKS.map((link) => (
            <a key={link.label} href={link.href} className="py-2 text-[14px] text-muted transition-colors hover:text-ink">
              {link.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <button type="button" className="btn btn-light !min-h-10 !px-4 !text-[14px]" onClick={() => concept.open('Request access')}>
            Request access
          </button>
          <button
            type="button"
            className="btn btn-ghost !min-h-11 !px-4 !text-[14px] min-[901px]:!hidden"
            aria-haspopup="dialog"
            onClick={menu.open}
          >
            Menu
          </button>
        </div>
      </div>
    </div>
  );
}
