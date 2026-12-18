import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, ReactElement, RefObject } from 'react';
import { AddButton } from '../components/AddButton.tsx';
import { useCart } from '../components/CartContext.tsx';
import { cupUrl, decodeImage, svgUrl } from '../components/cups/cupImages.ts';
import { HeroChrome } from '../components/hero/HeroChrome.tsx';
import { Beans, Cinnamon, GoldSpoon, StarAnise, SugarCubes } from '../components/hero/Props.tsx';
import { INNER_RATIO, RING_IMAGE_SCALE, RingSvg } from '../components/hero/RingSvg.tsx';
import { Steam } from '../components/hero/Steam.tsx';
import { useInView } from '../hooks/useInView.ts';
import { usePageVisible } from '../hooks/usePageVisible.ts';
import { useReducedMotion } from '../hooks/useReducedMotion.ts';
import { RING_FIT, useTray } from '../hooks/useTray.ts';
import { useStage } from '../hooks/useStage.ts';
import { DRINKS } from '../lib/drinks.ts';
import { CUP_COUNT, cupDiff } from '../lib/tray.ts';
import type { PortraitFrame } from '../lib/tray.ts';
import Magnet from '../reactbits/Magnet.tsx';
import { useFittedTitle } from '../hooks/useFittedTitle.ts';
import { heroProps } from '../components/hero/heroProps.ts';
import type { PropSpec } from '../components/hero/heroProps.ts';

const U = (n: number) => `calc(var(--u) * ${n})`;
const LOAD_TIMEOUT_MS = 3500;
const SHADOW_SCALE = 1.12;
const TITLE_WIDTH = { landscape: 1062, portrait: 350 } as const;

interface HeroProps {
  /** Keeps the tray turning while the ticker below is on screen. */
  readonly keepRunning: boolean;
}

const PROP_VIEWS: Record<PropSpec['kind'], () => ReactElement> = {
  beans: Beans,
  cinnamon: Cinnamon,
  anise: StarAnise,
  sugar: SugarCubes,
  spoon: GoldSpoon,
};

function isPortraitFrame(frame: object): frame is PortraitFrame {
  return 'copyTop' in frame;
}

export function Hero({ keepRunning }: HeroProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const menuRef = useRef<HTMLButtonElement | null>(null);
  const cartRef = useRef<HTMLButtonElement | null>(null);
  const cups = useRef<(HTMLElement | null)[]>([]);
  const shadows = useRef<(HTMLElement | null)[]>([]);
  const ring = useRef<HTMLElement | null>(null);
  const name = useRef<HTMLElement | null>(null);
  const steam = useRef<HTMLElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);

  const [front, setFront] = useState(0);
  const [ready, setReady] = useState(false);
  const [announce, setAnnounce] = useState('');
  const [paused, setPaused] = useState(false);
  const stage = useStage(heroRef);
  const { unit, portrait, frame } = stage;
  const reduced = useReducedMotion();
  const visible = usePageVisible();
  const heroInView = useInView(heroRef);
  const { menuOpen, drawerOpen, onAddRef } = useCart();

  const elements = useMemo(() => ({ cups, shadows, ring, name, steam }), []);
  const urls = useMemo(
    () => ({ cups: DRINKS.map((d) => cupUrl(d.id)), ring: svgUrl('ring', RingSvg) }),
    [],
  );

  useEffect(() => {
    let alive = true;
    const finish = () => alive && setReady(true);
    const timer = window.setTimeout(finish, LOAD_TIMEOUT_MS);
    Promise.all([document.fonts.ready, decodeImage(urls.ring), ...urls.cups.map(decodeImage)]).then(() => {
      window.clearTimeout(timer);
      requestAnimationFrame(finish);
    });
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [urls]);

  useEffect(() => {
    document.documentElement.style.setProperty('--u', `${unit}px`);
  }, [unit]);

  const active = ready && visible && !menuOpen && !drawerOpen && (heroInView || keepRunning);
  const { turn, stretchHold } = useTray({
    frame,
    unit,
    active,
    reduced,
    auto: !reduced && !paused,
    ready,
    elements,
    onFront: setFront,
  });

  useEffect(() => {
    onAddRef.current = () => stretchHold(1600);
    return () => {
      onAddRef.current = null;
    };
  }, [onAddRef, stretchHold]);

  const turnBy = useCallback(
    (direction: 1 | -1, drink: string) => {
      setPaused(true);
      turn(direction);
      setAnnounce(`Now pouring ${drink}`);
    },
    [turn],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      if (event.altKey || event.ctrlKey || event.metaKey || menuOpen || drawerOpen || !heroInView) return;
      const target = event.target;
      if (target instanceof HTMLElement && target.closest('input, textarea, select, [role="slider"], [contenteditable], dialog')) return;
      const direction = event.key === 'ArrowRight' ? 1 : -1;
      const next = DRINKS[(front + direction + CUP_COUNT) % CUP_COUNT];
      turnBy(direction, next.label);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [front, heroInView, menuOpen, drawerOpen, turnBy]);

  const drink = DRINKS[front];
  const title = useFittedTitle(titleRef, portrait ? TITLE_WIDTH.portrait : TITLE_WIDTH.landscape, ready);
  const { R, big } = frame.layout;
  const cx = frame.width / 2;
  const cy = frame.bowlY - R;
  const ringSize = (2 * R) / RING_FIT;
  const outer = ringSize / 2;
  const inner = outer * INNER_RATIO;
  const ringShadowSize = (outer + 14) * 2;
  const stops = [(inner - 10) / (outer + 14), (inner + 6) / (outer + 14), (outer - 4) / (outer + 14)];
  const pct = (n: number) => `${(n * 100).toFixed(2)}%`;

  const copy = portrait && isPortraitFrame(frame) ? portraitCopy(frame) : landscapeCopy();
  const specs = heroProps(portrait, frame.bowlY, frame.height, isPortraitFrame(frame) ? frame.titleTop : 0);

  return (
    <section ref={heroRef as RefObject<HTMLElement>} className="hero" id="top" data-portrait={portrait} aria-label="Crema Lab: the tray">
      <HeroChrome
        menuRef={menuRef}
        cartRef={cartRef}
        showPause={!reduced}
        playing={!paused}
        onTogglePause={() => setPaused((value) => !value)}
      />
      <div className="hero-lines" aria-hidden="true" />
      <div className="stage" data-ready={ready} style={{ '--u': `${unit}px`, width: U(frame.width), height: U(frame.height) } as CSSProperties}>
        <div
          className="ring-shadow"
          aria-hidden="true"
          style={{
            width: U(ringShadowSize),
            height: U(ringShadowSize),
            transform: `translate(${U(cx - ringShadowSize / 2)}, ${U(cy + 10 - ringShadowSize / 2)})`,
            background: `radial-gradient(circle closest-side, transparent ${pct(stops[0])}, rgba(40,20,8,.17) ${pct(stops[1])}, rgba(40,20,8,.17) ${pct(stops[2])}, transparent 100%)`,
          }}
        />
        <img
          ref={ring as RefObject<HTMLImageElement>}
          className="tray-ring"
          src={urls.ring}
          alt=""
          draggable={false}
          style={{ width: U(ringSize * RING_IMAGE_SCALE), height: U(ringSize * RING_IMAGE_SCALE) }}
        />
        {DRINKS.map((d, i) => {
          const diff = cupDiff(i, front);
          const side = Math.abs(diff) === 1;
          const label = diff === 0 ? `${d.label}, in front` : `Turn the tray to ${d.label}`;
          return (
            <div key={d.id} style={{ display: 'contents' }}>
              <div
                ref={(el) => {
                  shadows.current[i] = el;
                }}
                className="cup-shadow"
                aria-hidden="true"
                style={{ width: U(big * SHADOW_SCALE), height: U(big * SHADOW_SCALE) }}
              />
              <button
                ref={(el) => {
                  cups.current[i] = el;
                }}
                type="button"
                className="cup"
                data-side={side}
                aria-label={label}
                aria-current={diff === 0 ? 'true' : undefined}
                aria-hidden={Math.abs(diff) > 1 ? true : undefined}
                tabIndex={side ? 0 : -1}
                style={{ width: U(big), height: U(big), pointerEvents: side ? 'auto' : 'none' }}
                onClick={() => side && turnBy(diff > 0 ? 1 : -1, d.label)}
              >
                <img src={urls.cups[i]} alt="" draggable={false} />
              </button>
            </div>
          );
        })}

        {specs.map((spec) => {
          const View = PROP_VIEWS[spec.kind];
          return (
            <div
              key={spec.id}
              className="prop"
              aria-hidden="true"
              style={{
                left: U(spec.x),
                top: U(spec.y),
                width: U(spec.width),
                transform: `rotate(${spec.rotate}deg)${spec.mirror ? ' scaleX(-1)' : ''}`,
              }}
            >
              <View />
            </div>
          );
        })}

        <div
          ref={steam as RefObject<HTMLDivElement>}
          className="steam"
          aria-hidden="true"
          style={{ width: U(big * 0.78), height: U(big * 0.78), left: U(cx - big * 0.39), top: U(frame.bowlY - big * 0.39) }}
        >
          <Steam />
        </div>

        <div className="copy-eyebrow" style={copy.eyebrow}>
          <span className="rule" />
          <span>FRESH POUR</span>
          <span className="rule rule-after" />
        </div>
        <div className="copy-name" style={copy.name}>
          <div ref={name as RefObject<HTMLDivElement>} className="name-swap">
            <span>{drink.name[0]}</span>
            <span>{drink.name[1]}</span>
          </div>
        </div>
        <div className="copy-order" style={copy.order}>
          <Magnet padding={50} magnetStrength={3} spring={{ stiffness: 170, damping: 27, mass: 1 }} disabled={reduced}>
            <AddButton
              item={{ id: drink.id, name: drink.label, priceCents: drink.priceCents }}
              className="order-button"
              sparkColor={drink.ink}
              label={`Order now: ${drink.label}, added to a demo cart`}
            >
              ORDER NOW
            </AddButton>
          </Magnet>
        </div>
        <h1 ref={titleRef} className="hero-title" style={{ ...copy.title, fontSize: U(title) }}>
          CREMA LAB
        </h1>
      </div>
      <div className="vignette" aria-hidden="true" />
      <p className="sr-only" role="status">
        {announce}
      </p>
    </section>
  );
}

function landscapeCopy() {
  return {
    eyebrow: { left: U(158), top: U(455) },
    name: { left: U(190), top: U(497) },
    order: { left: U(190), top: U(572) },
    title: { left: U(190), top: U(632) },
  } satisfies Record<string, CSSProperties>;
}

function portraitCopy(frame: PortraitFrame) {
  const centred = { left: 0, width: U(frame.width), justifyContent: 'center', textAlign: 'center' } as const;
  return {
    eyebrow: { ...centred, top: U(frame.copyTop), fontSize: `max(9px, ${U(12)})`, '--rule': U(40), '--gap': U(12) } as CSSProperties,
    name: { ...centred, top: U(frame.copyTop + 30), fontSize: `max(11px, ${U(17)})` } as CSSProperties,
    order: { ...centred, top: U(frame.copyTop + 92), fontSize: `max(9px, ${U(13)})` } as CSSProperties,
    title: { left: U((frame.width - TITLE_WIDTH.portrait) / 2), top: U(frame.titleTop) } as CSSProperties,
  };
}
