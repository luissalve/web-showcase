import { createContext, useCallback, useContext, useMemo, useRef } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { useConcept } from './ConceptDialog.tsx';
import { Logo } from './Status.tsx';

export const NAV_LINKS = [
  { label: 'Product', href: '#feeds' },
  { label: 'Coverage', href: '#probe' },
  { label: 'Docs', href: '#api' },
  { label: 'Pricing', href: '#pricing' },
] as const;

interface MenuApi {
  open: () => void;
}

const MenuContext = createContext<MenuApi | null>(null);

export function useMenu(): MenuApi {
  const api = useContext(MenuContext);
  if (!api) throw new Error('useMenu must be used inside SiteMenuProvider');
  return api;
}

/** The phone menu: a full-height sheet. A native modal dialog, so Tab is trapped, Escape closes it and focus returns. */
export function SiteMenuProvider({ children }: { children: ReactNode }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const concept = useConcept();
  const open = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);
  const api = useMemo<MenuApi>(() => ({ open }), [open]);
  const close = () => dialogRef.current?.close();

  return (
    <MenuContext.Provider value={api}>
      {children}
      <dialog ref={dialogRef} className="sheet" aria-label="Menu">
        <div className="flex min-h-dvh flex-col px-[22px] pb-8 pt-5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2.5 text-[18px] font-semibold tracking-tight">
              <Logo />
              Halcyon
            </span>
            <button type="button" className="btn btn-ghost !min-h-11 !px-5 !text-[14px]" onClick={close} autoFocus>
              Close
            </button>
          </div>

          <nav aria-label="Menu" className="mt-12 flex flex-col">
            {NAV_LINKS.map((link, index) => (
              <a
                key={link.label}
                href={link.href}
                onClick={close}
                className="sheet-link flex min-h-[72px] items-baseline gap-5 border-b border-line py-4 font-serif text-[44px] leading-none"
                style={{ '--i': index } as CSSProperties}
              >
                <span className="mono w-6 text-muted tabular-nums">0{index + 1}</span>
                {link.label}
              </a>
            ))}
          </nav>

          <div className="mt-auto flex flex-col gap-3 pt-10">
            <button
              type="button"
              className="btn btn-light"
              onClick={() => {
                close();
                concept.open('Request access');
              }}
            >
              Request access
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                close();
                concept.open('Sign in');
              }}
            >
              Sign in
            </button>
          </div>
        </div>
      </dialog>
    </MenuContext.Provider>
  );
}
