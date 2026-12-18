# Crema Lab

A neighbourhood coffee bar and small roastery at an invented "14 Alder Row". Five drinks, roasted on Tuesdays, poured
all week. It is a concept site: no real café, no real orders, and nothing leaves the browser.

## Concept

**Five pours on a turning tray, and every drink owns a colour.** The hero is a travertine tray seen from above with five
cups on it. Each 72-degree step turns the tray one cup and the whole page takes that drink's colour: pistachio for the
matcha, orange for the espresso, sky for the cortado, apricot for the flat white, lilac for the cocoa. The same idea
runs down the page: flat colour fields, top-down objects, one chunky display face used large, and anything that turns
does so in 72-degree steps.

## Sections

| Section | What it does |
| --- | --- |
| Hero: the tray | Turning ring, five drawn cups, colour crossfade, steam, props, ORDER NOW, demo cart and menu overlay. Click a side cup, press the arrow keys, or let it turn. A pause button stops the auto-turn; any manual turn stops it for good, and reduced motion never starts it. |
| Ticker | House rules at scroll speed on the live drink colour. Keeps the tray turning while it is on screen. |
| The five | Cream board that tints to the drink you point at or the row crossing the middle of the screen (so touch gets it too), numbered rows, filter chips that really filter, an "Also on the bar" list and add-to-cart buttons. |
| From green to cup | A draggable, keyboard-operable roast curve driving a code-drawn bean on a travertine disc that turns one 72° notch per phase, with time, drum temperature, rate of rise and phase readouts. On phones the chart is taller and the bean and a live readout stay pinned above it while you drag. |
| Beans by post | Configurator for roast, grind, bag size and delivery rhythm. The section tints per roast, the price rolls, and a drawn kraft pouch changes with every choice: roast tone, whole beans or grounds, bag size, deliveries per month. |
| Find the bar | Code-drawn map (park with a pond, tram line, bridge, bike, scale bar and a pulsing pin that pauses off screen), seven-day hours table and an open/closed line computed from the visitor's local clock. |
| Regulars say | Five invented quotes, set in Sorts Mill Goudy italic, on a draggable card stack with previous and next buttons and arrow keys. |
| Footer | Giant wordmark in the five drink colours cropped by the bottom edge, newsletter field that validates and sends nothing, and the template credit. |

## Palette and type

| Role | Colour |
| --- | --- |
| Pistachio / ink | `#BCD88C` / `#213416` |
| Orange / ink | `#EE9460` / `#2E1003` |
| Sky / ink | `#9DC4E6` / `#13294A` |
| Apricot / ink | `#F2C79C` / `#4A2412` |
| Lilac / ink | `#B8A5DE` / `#211843` |
| Cream | `#F6EEDF` |
| Espresso | `#2A1A10` |

Bowlby One for display, used sparingly and large. Instrument Sans for everything you read. Sorts Mill Goudy italic for the regulars' quotes: an old-style face with the warmth of a printed menu, against the weight of the display type.

## Motion

- One animation loop drives the tray and writes transforms and colour variables directly, so React only re-renders when
  the front cup changes. It stops when the hero is off screen, the tab is hidden or an overlay is open.
- Each cup is a React SVG component turned into an image once, so the SVG filters never run per frame.
- The tray's auto-turn runs only when motion is allowed and the visitor has not paused it; key presses during a turn are queued, the last one wins.
- The ticker, the roast play-through and the title reveals all stand still or show their end state under
  `prefers-reduced-motion`.

## React Bits used

| Component | Where | Adaptation |
| --- | --- | --- |
| Magnet | ORDER NOW | Spring tuned so it never overshoots. |
| ClickSpark | Every add button | Dot sparks in the drink's ink colour. |
| StaggeredMenu | Navigation overlay | Rewritten as a controlled full-screen overlay: focus trap, Escape, inert when closed, no header. |
| ScrollVelocity | Ticker | Pauses while off screen or in a background tab. |
| CircularText | Menu badge | Centre holds a drawn bean. |
| Counter | Subscription price | Bounce set to zero. |
| Stack | Regulars say | Fan layout, tap or drag to advance, arrow keys both ways. Gained a `controlsRef` so outside buttons can turn it. |
| SplitText | Section titles | Word and character reveal, with a visible reduced-motion fallback. |

## Drawn in code

Every cup, saucer, bean, spoon, spice, steam curl, the roast bean, the neighbourhood map and the footer wordmark are SVG
or CSS. There are no photographs, no raster images and no external requests.

## Deviations from the template spec

- The first hold on the tray is 3.2 s instead of 1.4 s, so a first glance and a poster both catch a settled frame.
- The hero's corner buttons use the drink's ink colour instead of white, for contrast on the pale fields.
- Steam is three stacked strokes per curl rather than a blur filter.
- The template credit sits in the footer, not the top of the hero.
- `tsconfig.json` adds the `node` types so the unit tests can import `node:test`.

## Tests

The logic lives in `src/lib` as pure functions with unit tests: colour maths, tray geometry, the roast curve, subscription
pricing, opening hours, the cart and email validation.

```
node --test "sites/crema-lab/**/*.test.ts"
```

## Credits

Template by [motionsites.co](https://motionsites.co). React Bits components from [reactbits.dev](https://reactbits.dev).
Fonts from Fontsource: Bowlby One, Instrument Sans and Sorts Mill Goudy.
