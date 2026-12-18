import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';

interface ConceptApi {
  /** Opens the concept dialog; `action` names what the visitor asked for. */
  open: (action: string) => void;
}

const ConceptContext = createContext<ConceptApi | null>(null);

export function useConcept(): ConceptApi {
  const api = useContext(ConceptContext);
  if (!api) throw new Error('useConcept must be used inside ConceptProvider');
  return api;
}

export function ConceptProvider({ children }: { children: ReactNode }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [action, setAction] = useState('');

  const open = useCallback((requested: string) => {
    setAction(requested);
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const api = useMemo<ConceptApi>(() => ({ open }), [open]);
  const close = () => dialogRef.current?.close();

  return (
    <ConceptContext.Provider value={api}>
      {children}
      <dialog
        ref={dialogRef}
        className="concept"
        aria-labelledby="concept-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        <div className="p-7 sm:p-8">
          <h2 id="concept-title" className="text-[34px] leading-[1.05]">
            {action ? `“${action}” is part of a design concept.` : 'Halcyon is a design concept.'}
          </h2>
          <p className="mt-4 text-[15.5px] leading-relaxed text-muted">
            Halcyon is a fictional weather-risk API, built as a design and engineering example. No account, API key or
            forecast is issued, nothing you do here is sent anywhere, and the field you see is generated in your
            browser.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button type="button" className="btn btn-light" onClick={close} autoFocus>
              Back to the page
            </button>
          </div>
        </div>
      </dialog>
    </ConceptContext.Provider>
  );
}
