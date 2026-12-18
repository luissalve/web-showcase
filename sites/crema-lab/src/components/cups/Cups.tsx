import type { ComponentType, ReactNode } from 'react';
import type { Drink } from '../../lib/drinks.ts';
import { mixHex } from '../../lib/colour.ts';
import { BubbleField, Bubble, Rosetta, SeaSalt, TigerStripes, Tulip } from './art.tsx';
import {
  Bowl,
  BowlDefs,
  CENTRE,
  CupRoot,
  Handle,
  HandleDefs,
  type Glaze,
  Radial,
  Saucer,
  SaucerDefs,
  glaze,
  seeded,
} from './kit.tsx';

const WHITE_PORCELAIN = glaze('#F4F2EC', 0.26);
const NAVY: Glaze = { hi: '#6682BC', mid: '#2C4879', edge: '#1B2F57', deep: '#0F1C3A' };
const BLACK_GLAZE: Glaze = { hi: '#53545C', mid: '#222327', edge: '#101012', deep: '#050506' };
const CELADON = glaze('#C3D8C4', 0.3);

const SAUCER_R = 585;
const CUP_R = 352;
const CUP_X = 594;
const CUP_Y = 588;
const HANDLE_ANGLE = 26;

interface SetProps {
  readonly cup: Glaze;
  readonly saucer: Glaze;
  readonly inner: string;
  readonly glint?: number;
  readonly children: ReactNode;
  readonly defs: ReactNode;
}

/** A cup on its saucer, shared by four of the five drinks. */
function CupOnSaucer({ cup, saucer, inner, glint, children, defs }: SetProps) {
  return (
    <CupRoot
      defs={
        <>
          <SaucerDefs tones={saucer} />
          <HandleDefs tones={cup} />
          <BowlDefs tones={cup} inner={inner} />
          {defs}
        </>
      }
    >
      <Saucer cx={CENTRE} cy={CENTRE} r={SAUCER_R} tones={saucer} glint={glint} cupR={CUP_R} cupOffset={[CUP_X - CENTRE, CUP_Y - CENTRE]} />
      <Handle cx={CUP_X} cy={CUP_Y} r={CUP_R} angle={HANDLE_ANGLE} tones={cup} />
      <Bowl cx={CUP_X} cy={CUP_Y} r={CUP_R} tones={cup}>
        {children}
      </Bowl>
    </CupRoot>
  );
}

export function MatchaCup() {
  return (
    <CupOnSaucer
      cup={CELADON}
      saucer={CELADON}
      inner={mixHex('#C3D8C4', '#8FAE92', 0.5)}
      defs={
        <Radial
          id="liquid"
          stops={[
            [0, '#BAD47C'],
            [0.55, '#98B65E'],
            [1, '#6A8A3A'],
          ]}
          fx={0.42}
          fy={0.38}
          r={0.7}
        />
      }
    >
      <circle r="340" fill="url(#liquid)" />
      <BubbleField radius={250} count={26} seed={11} fill="#C7DB93" edge="#85A24E" minR={3} maxR={9} />
      <g transform="translate(0 4)">
        <Tulip size={225} cream="#F1F6DA" shade="#5E7F36" />
      </g>
      <ellipse cx="-90" cy="-140" rx="150" ry="62" fill="#fff" opacity="0.14" transform="rotate(-28 -90 -140)" filter="url(#blur-14)" />
    </CupOnSaucer>
  );
}

const ESPRESSO_R = 430;
const ESPRESSO_X = 520;
const ESPRESSO_Y = 592;

export function EspressoCup() {
  const rand = seeded(23);
  const bubbles = Array.from({ length: 11 }, (_, i) => {
    const a = rand() * Math.PI * 2;
    const d = 120 + rand() * 230;
    return { x: Math.cos(a) * d, y: Math.sin(a) * d, r: 7 + rand() * 15, key: i };
  });
  return (
    <CupRoot
      defs={
        <>
          <HandleDefs tones={WHITE_PORCELAIN} />
          <BowlDefs tones={WHITE_PORCELAIN} inner="#E4DFD4" />
          <Radial
            id="liquid"
            stops={[
              [0, '#EBCB90'],
              [0.5, '#D49A55'],
              [0.88, '#A2602A'],
              [1, '#6B3814'],
            ]}
            fx={0.46}
            fy={0.42}
            r={0.62}
          />
        </>
      }
    >
      <Handle cx={ESPRESSO_X} cy={ESPRESSO_Y} r={ESPRESSO_R} angle={24} tones={WHITE_PORCELAIN} reach={160} thickness={60} />
      <Bowl cx={ESPRESSO_X} cy={ESPRESSO_Y} r={ESPRESSO_R} tones={WHITE_PORCELAIN}>
        <circle r="420" fill="url(#liquid)" />
        <TigerStripes radius={370} seed={5} dark="#7A3C14" light="#F3D295" />
        <circle r="360" fill="none" stroke="#3e1b06" strokeOpacity="0.4" strokeWidth="40" filter="url(#blur-14)" />
        <circle r="70" fill="#F3D69C" opacity="0.35" filter="url(#blur-14)" />
        {bubbles.map((b) => (
          <Bubble key={b.key} x={b.x} y={b.y} r={b.r} fill="#4B2209" edge="#2C1204" glint={0.45} />
        ))}
        <ellipse cx="-120" cy="-170" rx="190" ry="70" fill="#fff" opacity="0.2" transform="rotate(-30 -120 -170)" filter="url(#blur-14)" />
      </Bowl>
    </CupRoot>
  );
}

export function CortadoCup() {
  return (
    <CupOnSaucer
      cup={WHITE_PORCELAIN}
      saucer={BLACK_GLAZE}
      inner="#E6E2D8"
      glint={0.55}
      defs={
        <Radial
          id="liquid"
          stops={[
            [0, '#D2A56C'],
            [0.5, '#B07A40'],
            [1, '#74421C'],
          ]}
          fx={0.44}
          fy={0.4}
          r={0.68}
        />
      }
    >
      <circle r="340" fill="url(#liquid)" />
      <circle r="262" fill="none" stroke="#4A2710" strokeOpacity="0.35" strokeWidth="36" filter="url(#blur-14)" />
      <Rosetta size={215} cream="#FBF1DE" shade="#4A2710" leaves={5} seed={7} lean={1.6} />
      <ellipse cx="-100" cy="-150" rx="150" ry="55" fill="#fff" opacity="0.16" transform="rotate(-28 -100 -150)" filter="url(#blur-14)" />
    </CupOnSaucer>
  );
}

export function FlatWhiteCup() {
  return (
    <CupOnSaucer
      cup={NAVY}
      saucer={NAVY}
      inner="#18294D"
      glint={0.6}
      defs={
        <Radial
          id="liquid"
          stops={[
            [0, '#BE8A55'],
            [0.5, '#98602F'],
            [1, '#5B3117'],
          ]}
          fx={0.44}
          fy={0.4}
          r={0.68}
        />
      }
    >
      <circle r="340" fill="url(#liquid)" />
      <circle r="262" fill="none" stroke="#2F170A" strokeOpacity="0.4" strokeWidth="40" filter="url(#blur-14)" />
      <Rosetta size={240} cream="#F1DFC0" shade="#5B3117" leaves={13} seed={19} lean={-1} turn={-12} stemWidth={3} />
      <ellipse cx="-100" cy="-150" rx="150" ry="55" fill="#fff" opacity="0.15" transform="rotate(-28 -100 -150)" filter="url(#blur-14)" />
    </CupOnSaucer>
  );
}

export function CocoaCup() {
  const rand = seeded(41);
  const dust = Array.from({ length: 60 }, (_, i) => {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand()) * 250;
    return { x: Math.cos(a) * d, y: Math.sin(a) * d, r: 1.5 + rand() * 3.5, key: i };
  });
  return (
    <CupOnSaucer
      cup={WHITE_PORCELAIN}
      saucer={WHITE_PORCELAIN}
      inner="#E4E0D6"
      defs={
        <Radial
          id="liquid"
          stops={[
            [0, '#CDBEB2'],
            [0.55, '#AC9A8D'],
            [1, '#7E6C5F'],
          ]}
          fx={0.44}
          fy={0.4}
          r={0.7}
        />
      }
    >
      <circle r="340" fill="url(#liquid)" />
      <BubbleField radius={262} count={120} seed={31} fill="#D8CCC1" edge="#8F7D6E" minR={4} maxR={19} />
      {dust.map((p) => (
        <circle key={p.key} cx={p.x} cy={p.y} r={p.r} fill="#4A2A1A" opacity="0.5" />
      ))}
      <SeaSalt radius={235} count={34} seed={13} />
      <ellipse cx="-100" cy="-150" rx="150" ry="55" fill="#fff" opacity="0.2" transform="rotate(-28 -100 -150)" filter="url(#blur-14)" />
    </CupOnSaucer>
  );
}

export const CUPS: Readonly<Record<Drink['id'], ComponentType>> = {
  matcha: MatchaCup,
  espresso: EspressoCup,
  cortado: CortadoCup,
  'flat-white': FlatWhiteCup,
  cocoa: CocoaCup,
};
