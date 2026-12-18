export interface PropSpec {
  readonly id: string;
  readonly kind: 'beans' | 'cinnamon' | 'anise' | 'sugar' | 'spoon';
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly rotate: number;
  readonly mirror?: boolean;
}

/** Where each counter prop sits, in design units, for both frames. */
export function heroProps(portrait: boolean, bowlY: number, frameHeight: number, titleTop: number): readonly PropSpec[] {
  if (!portrait) {
    return [
      { id: 'beans', kind: 'beans', x: -28, y: 150, width: 230, rotate: 0 },
      { id: 'cinnamon', kind: 'cinnamon', x: 24, y: 336, width: 190, rotate: -16 },
      { id: 'anise', kind: 'anise', x: 1252, y: 318, width: 132, rotate: 12 },
      { id: 'sugar', kind: 'sugar', x: 1262, y: 470, width: 146, rotate: -6 },
      { id: 'spoon-l', kind: 'spoon', x: 86, y: 760, width: 210, rotate: 0 },
      { id: 'spoon-r', kind: 'spoon', x: 1146, y: 760, width: 210, rotate: 0, mirror: true },
    ];
  }
  const c = bowlY;
  const t = Math.max(titleTop, Math.min(frameHeight - 170, titleTop + 24));
  return [
    { id: 'beans', kind: 'beans', x: -44, y: c + 132, width: 124, rotate: 0 },
    { id: 'cinnamon', kind: 'cinnamon', x: -30, y: c + 248, width: 104, rotate: -16 },
    { id: 'anise', kind: 'anise', x: 300, y: c + 150, width: 84, rotate: 12 },
    { id: 'sugar', kind: 'sugar', x: 304, y: c + 232, width: 90, rotate: -6 },
    { id: 'spoon-l', kind: 'spoon', x: -44, y: t + 62, width: 150, rotate: 0 },
    { id: 'spoon-r', kind: 'spoon', x: 284, y: t + 62, width: 150, rotate: 0, mirror: true },
  ];
}
