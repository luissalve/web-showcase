import { useConcept } from '../../components/ConceptDialog.tsx';
import { NAV_LINKS, useMenu } from '../../components/SiteMenu.tsx';
import { Logo } from '../../components/Status.tsx';

export function HeroNav() {
  const concept = useConcept();
  const menu = useMenu();

  return (
    <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-[22px] py-5 min-[901px]:gutter-x min-[901px]:py-[26px]">
      <a href="#top" className="flex items-center gap-2.5 text-[18px] font-semibold tracking-tight" aria-label="Halcyon, top of page">
        <Logo />
        Halcyon
      </a>

      <nav aria-label="Primary" className="hidden items-center gap-9 min-[901px]:flex">
        {NAV_LINKS.map((link) => (
          <a key={link.label} href={link.href} className="py-2 text-[14px] text-muted transition-colors hover:text-ink">
            {link.label}
          </a>
        ))}
      </nav>

      <div className="hidden items-center gap-3 min-[901px]:flex">
        <button
          type="button"
          className="px-3 py-2 text-[14px] text-muted transition-colors hover:text-ink"
          onClick={() => concept.open('Sign in')}
        >
          Sign in
        </button>
        <button type="button" className="btn btn-light !min-h-10 !px-[18px] !text-[14px]" onClick={() => concept.open('Request access')}>
          Request access
        </button>
      </div>

      <button
        type="button"
        className="btn btn-ghost !min-h-11 !px-5 !text-[14px] min-[901px]:!hidden"
        aria-haspopup="dialog"
        onClick={menu.open}
      >
        Menu
      </button>

    </div>
  );
}
