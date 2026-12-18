# Halcyon

A concept site for a fictional weather-risk API aimed at operations teams: ports, rail yards, cold stores and depots.
Halcyon turns satellite, radar and station feeds into an hourly risk score for every site a company runs, so people can
reroute, restock or close early while there is still time.

Nothing here is real. No account, API key or forecast is issued, nothing is sent anywhere, and the field the page draws
is generated in the browser.

## The one idea

**One field drives everything.** The hero's isobar map is a real periodic scalar field, evaluated in the browser. Every
number on the page is read from that same function: the four site markers, the 48 h forecast bars, the pipeline score,
the probe, the alert rule, the status feed and the API reply. Every live reading comes from the field. The only fixed
numbers are the placeholder reply shown before a request is sent, which is labelled as an example, and the invented
date on the reply's timestamp.

The field repeats every 12.5 s, and one period also stands for 48 forecast hours, so the "next 48 h" a visitor sees is
literally the field one period ahead. Contour lines, mono data labels, serif numerals and the three status colours
(teal LOW, amber WATCH, flare ACT, used for status and nothing else) are carried through every section.

## Who it is for

Operations and logistics leads who have to decide, an hour or two early, whether to move trailers, pull a delivery
forward or close a venue. The voice is calm, exact and operational: numbers carry units, nothing is hyped.

## Sections

| Section | Job |
| --- | --- |
| Hero | The field itself: 17 marching-squares contour levels with a hot core, dot graticule, radar sweep around Site 04, four markers reading live risk, the 48 h forecast panel. |
| Three feeds, one score | Explains the product as a left-to-right pipeline: three framed instrument diagrams (swath, radar arc, station mesh with readings) whose traces converge on a live score read-out with a 12 h history strip. On phones the traces become a short vertical merge. |
| Ask any point | The interactive centrepiece. A second view of the same field; pointer, drag or arrow keys move a crosshair, and the panel shows coordinates, score, status and the next six hours as bars on a local scale with the 0.45 and 0.70 thresholds. Points can be pinned and keep updating. |
| Wire it in | cURL / TypeScript / Python samples with a tokenizer written for this site, a simulated request whose JSON reply is decrypted into view, and a webhook rule builder that counts the hours of the next 48 that would trigger. |
| What teams do with an hour | Three editorial rows (Reroute, Restock, Close early). Each timeline is a 24-bar strip read from the field at a frozen moment and place (`lib/plays.ts`); the alert and the arrival are where the bars first cross the rule and weather levels, and the lead time is measured between them. Times in the copy are filled in from the same data. The timeline alternates sides and draws its lead bracket once on reveal. |
| Live at the edge | The field returns, dimmed, behind a live feed of status changes generated from the field, next to four count-up design targets. |
| Pricing | One table-like layout on the lifted surface; a sites slider and billing toggle recompute the Operations estimate, and the Recommended badge moves to Sandbox (up to 3 sites) or Enterprise (200 and up) with the slider. |
| Questions | Six honest answers in native `details` elements, including what the concept does not do. |
| Footer | A closing headline over contour lines drawn from the same field at the storm's peak, links, a live status line and the template credit. |
| Chrome | A slim bar fades in once the hero has mostly scrolled away (logo, links, Request access; Menu on phones). The phone menu is a full-height sheet. Sections carry a mono index (01 to 08) so the rhythm reads from any screenful. |

## Palette

| Token | Value | Use |
| --- | --- | --- |
| Night | `#05080f` | Page |
| Lifted | `#0a101c` | Two sections on a slightly raised surface |
| Ink | `#eaf0fa` | Text; muted at 68% |
| Line | `rgba(234,240,250,.14)` | Hairlines |
| Teal / Amber / Flare | `#3cc8b4` / `#ffb547` / `#ff6a3d` | LOW / WATCH / ACT only (the hero contours and sweep are the one place the field itself is coloured) |
| Accent | `#ffc982` | Italic emphasis in headlines, strings in code |
| Ice | `#96d6e6` | Feed diagrams and syntax keywords |

## Type

Noto Serif Display, set narrow, for headlines and every large numeral (italic for emphasis), Inter Tight for interface and body,
JetBrains Mono for data labels, units, chips and code. All three are self-hosted through Fontsource.

## Motion

Slow, continuous and periodic. The shared clock (`components/clock.ts`) is the only time source; every canvas and
read-out is a function of it. Marker rings pulse five times per period, the feed diagrams loop on half a period, the
radar turns twice per period. Entrances are short fade-rises; data ticks, it does not bounce.

- One `requestAnimationFrame` loop per canvas, paused by an `IntersectionObserver` and by `visibilitychange`.
- Canvas pixel ratio is capped at 2; one reused `Float32Array` per canvas; if a frame takes over 10 ms the contour work
  is halved.
- Reduced motion: the field is one still frame at t = 9.4 s, the moment the storm core is in place (the earlier frame at
  t = 3.1 s had let the core dissipate and showed a LOW panel), the sweep and marker rings stop, reveals show at once and
  the decrypt and count-up effects settle immediately.

## What is drawn in code

Everything. The contour field (canvas), the dot graticule (CSS), the radar sweep (eased conic gradient with a radial fall-off, on its own small canvas layer), the three
feed diagrams (SVG with CSS animation), the probe heat map and crosshair, the timelines, the footer contour lines (an SVG
path generated from the field at a frozen instant) and the favicon. There are no photographs, no external media and no
requests to any other host.

## Logic with tests (`src/lib`)

| File | Covers |
| --- | --- |
| `field.ts` | The field per the design: waves plus four moving pressure cells, normalised and clamped; periodic in t with period 12.5 s; status thresholds with their boundaries. |
| `contours.ts` | Marching squares with linear edge interpolation, both saddle cases, empty results. |
| `forecast.ts` | The 24 forecast bars (bar k is the field at `t + k * PERIOD / 24`) and the hourly series used by rules and the probe. |
| `rules.ts` | Hours in a window that sit inside a run of at least N hours at or above a threshold; first trigger hour; the rule sentence. |
| `pricing.ts` | Graduated tiers, annual discount, rounding, slider clamping, enterprise flag. |
| `tokens.ts` / `samples.ts` | The syntax tokenizer; every sample round-trips back to its source. |
| `plays.ts` | The three Teams scenarios: bars read from the field every 30 min, alert and arrival found by level crossing, lead time, clock times. |
| `events.ts` | Status changes between two instants, used for the live feed and its seed. |
| `format.ts` | Risk truncated (never rounded up across a threshold), lead times and clock times. |
| `view.ts` | Windows onto the shared world for each canvas, and conversions between screen and world. |

Run them with `node --test "sites/halcyon/**/*.test.ts"`.

### One world, several windows

The field is defined on a fixed world (`fx`, `fy` as fractions, 1.6:1). The hero shows the whole world, the probe shows
a window onto it and the footer band shows it again. A site is a point in the world, so Site 04 reads the same value
in the hero marker, the forecast panel, the probe's S04 dot, the alert rule and the feed. On phones the hero shows a
window around the storm so contours keep their shape.

## React Bits

Each was copied with the repo tool and re-themed; none keeps its demo look.

| Component | Where | Adaptation |
| --- | --- | --- |
| `ShinyText` | "Public beta" in the hero chip | Accent colour with a white sheen on the field's 3.125 s divisor. |
| `FadeContent` | Section entrances (`components/Reveal.tsx`) | Plain fade only, 0.8 s, `power3.out`; scroll triggers are refreshed when fonts load or the page height changes. Hidden with opacity only, never `visibility`, so every control stays reachable by keyboard before it is revealed. |
| `DecryptedText` | Values in the simulated API reply | Hex scramble set, sequential reveal; the overshoot easing in its flip effect was replaced with an ease-out curve. |
| `CountUp` | The four design-target figures | Exponential ease-out, never the spring easing. |
| `AnimatedList` | The live status feed | Fade entrance, selection and arrow-key capture turned off, themed to hairline tiles; its spring was replaced with an ease-out curve and critical damping. |
| `SpotlightCard` | The recommended Operations plan | Warm accent spotlight on a raised surface. |

## Accessibility

Skip link, landmarks, one `h1` and ordered headings, visible `:focus-visible` rings, native `<dialog>` for the concept
note and the phone menu (focus trap, Escape, focus return), a polite live region for Site 04's status changes and for
probe, pin, copy and request results, `aria-hidden` on decorative canvases and SVG, 44 px touch targets, and a calm
reduced-motion page. The probe region is focusable and moves with the arrow keys (Shift for larger steps).

## Credits

- Hero layout, palette, type, geometry and timing follow a MotionSites template ("Halcyon Weather Risk");
  the footer carries the requested credit. The code and drawings are original to this site.
- React Bits components by David Haz, MIT with Commons Clause, copied into `src/reactbits/`.
- Noto Serif Display, Inter Tight and JetBrains Mono via Fontsource (SIL Open Font License).
