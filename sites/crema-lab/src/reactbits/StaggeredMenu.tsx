// React Bits · StaggeredMenu · https://reactbits.dev · MIT + Commons Clause
// Copied with scripts/rb-add.mjs. Used as part of this site, not redistributed as a library.
// Adapted for this site: it is driven by the page (open / onClose) instead of owning a toggle,
// it fills the screen, closed content is inert, and it traps focus and closes on Escape.
'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';

export interface StaggeredMenuItem {
  label: string;
  note: string;
  link: string;
  /** Background and ink used when the row is hovered or focused. */
  bg: string;
  ink: string;
}

export interface StaggeredMenuProps {
  open: boolean;
  onClose: () => void;
  items: StaggeredMenuItem[];
  /** Colours of the layers that slide in ahead of the panel. */
  colors?: string[];
  footer?: React.ReactNode;
  label?: string;
}

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
const LAYER_STAGGER = 0.08;
const ITEM_OFFSET = 130;

export const StaggeredMenu: React.FC<StaggeredMenuProps> = ({
  open,
  onClose,
  items,
  colors = ['#BCD88C', '#EE9460', '#9DC4E6'],
  footer,
  label = 'Site navigation'
}) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const layersRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const [mounted, setMounted] = useState(false);
  const reducedRef = useRef(false);

  useLayoutEffect(() => {
    reducedRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  const layerEls = useCallback(
    () => Array.from(layersRef.current?.querySelectorAll<HTMLElement>('.sm-prelayer') ?? []),
    []
  );

  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) return undefined;
    const ctx = gsap.context(() => {
      gsap.set([panel, ...layerEls()], { xPercent: 100 });
      gsap.set(panel.querySelectorAll('.sm-panel-itemLabel'), { yPercent: ITEM_OFFSET });
    });
    return () => ctx.revert();
  }, [layerEls]);

  const play = useCallback(() => {
    const panel = panelRef.current;
    if (!panel) return;
    timelineRef.current?.kill();
    const layers = layerEls();
    const labels = Array.from(panel.querySelectorAll<HTMLElement>('.sm-panel-itemLabel'));
    const meta = Array.from(panel.querySelectorAll<HTMLElement>('.sm-panel-meta'));
    const reduced = reducedRef.current;
    const tl = gsap.timeline();
    if (reduced) {
      tl.set([panel, ...layers], { xPercent: 0 }).set(labels, { yPercent: 0 }).set(meta, { opacity: 1 });
    } else {
      gsap.set(meta, { opacity: 0 });
      layers.forEach((layer, i) => {
        tl.fromTo(layer, { xPercent: 100 }, { xPercent: 0, duration: 0.5, ease: 'power4.out' }, i * LAYER_STAGGER);
      });
      const at = layers.length * LAYER_STAGGER;
      tl.fromTo(panel, { xPercent: 100 }, { xPercent: 0, duration: 0.65, ease: 'power4.out' }, at);
      tl.to(labels, { yPercent: 0, duration: 0.9, ease: 'power4.out', stagger: 0.07 }, at + 0.12);
      tl.to(meta, { opacity: 1, duration: 0.5, ease: 'power2.out', stagger: 0.05 }, at + 0.4);
    }
    timelineRef.current = tl;
  }, [layerEls]);

  const playClose = useCallback(() => {
    const panel = panelRef.current;
    if (!panel) return;
    timelineRef.current?.kill();
    const all = [...layerEls(), panel];
    const done = () => {
      gsap.set(panel.querySelectorAll('.sm-panel-itemLabel'), { yPercent: ITEM_OFFSET });
      setMounted(false);
    };
    if (reducedRef.current) {
      gsap.set(all, { xPercent: 100 });
      done();
      return;
    }
    timelineRef.current = gsap.timeline({ onComplete: done }).to(all, { xPercent: 100, duration: 0.32, ease: 'power3.in' });
  }, [layerEls]);

  const wasOpen = useRef(false);
  useEffect(() => {
    if (open && !wasOpen.current) {
      wasOpen.current = true;
      setMounted(true);
    } else if (!open && wasOpen.current) {
      wasOpen.current = false;
      playClose();
    }
  }, [open, playClose]);

  useEffect(() => {
    if (!mounted || !open) return;
    play();
    closeRef.current?.focus({ preventScroll: true });
  }, [mounted, open, play]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusables = Array.from(rootRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []);
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.documentElement.style.overflow = '';
    };
  }, [open, onClose]);

  return (
    <div
      ref={rootRef}
      className="sm-scope"
      role="dialog"
      aria-modal="true"
      aria-label={label}
      aria-hidden={!open}
      data-open={open || undefined}
      style={{ visibility: mounted || open ? 'visible' : 'hidden' }}
      {...(!open ? { inert: true } : {})}
    >
      <div ref={layersRef} className="sm-prelayers" aria-hidden="true">
        {colors.map(color => (
          <div key={color} className="sm-prelayer" style={{ background: color }} />
        ))}
      </div>
      <div ref={panelRef} className="sm-panel">
        <button ref={closeRef} type="button" className="sm-close" aria-label="Close navigation" onClick={onClose}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
        <ul className="sm-panel-list">
          {items.map((item, i) => (
            <li key={item.label} className="sm-panel-itemWrap">
              <a
                className="sm-panel-item"
                href={item.link}
                onClick={onClose}
                style={{ '--row-bg': item.bg, '--row-ink': item.ink } as React.CSSProperties}
              >
                <span className="sm-panel-meta sm-panel-number">{String(i + 1).padStart(2, '0')}</span>
                <span className="sm-panel-label">
                  <span className="sm-panel-itemLabel">{item.label}</span>
                </span>
                <span className="sm-panel-meta sm-panel-note">{item.note}</span>
              </a>
            </li>
          ))}
        </ul>
        {footer ? <div className="sm-panel-meta sm-panel-footer">{footer}</div> : null}
      </div>
    </div>
  );
};

export default StaggeredMenu;
