import { createElement } from 'react';
import type { ComponentType } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { Drink } from '../../lib/drinks.ts';
import { CUPS } from './Cups.tsx';

const cache = new Map<string, string>();

/** Turns an SVG component into an object URL once, so the browser rasterises it once instead of per frame. */
export function svgUrl(key: string, Component: ComponentType): string {
  const cached = cache.get(key);
  if (cached) return cached;
  const markup = renderToStaticMarkup(createElement(Component));
  const url = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml' }));
  cache.set(key, url);
  return url;
}

export function cupUrl(id: Drink['id']): string {
  return svgUrl(`cup:${id}`, CUPS[id]);
}

export async function decodeImage(url: string): Promise<void> {
  const image = new Image();
  image.src = url;
  try {
    await image.decode();
  } catch {
    // A failed decode must not block the page; the image element will simply paint late.
  }
}
