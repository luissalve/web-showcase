# Third-party notices

The [MIT licence](LICENSE) of this repository covers the code written for it. It does not cover the material listed
here, which stays under its own terms.

## React Bits

Files in `sites/*/src/reactbits/` come from [React Bits](https://reactbits.dev), copyright (c) 2026 David Haz, and
are used under the **MIT + Commons Clause License Condition v1.0**. The full licence text is in
[`public/licenses/react-bits.txt`](public/licenses/react-bits.txt) and is published with the built site at
`licenses/react-bits.txt`.

They ship here as part of each website, some of them adjusted to the site's palette and motion. They are not offered
as a component library, bundle or port, and they may not be sold, sublicensed or redistributed on their own. Do not
copy that folder into another project: get the components from [reactbits.dev](https://reactbits.dev) or its
[repository](https://github.com/DavidHDev/react-bits).

## MotionSites

Each site's hero starts from a [MotionSites](https://motionsites.co) template, named in that site's `site.json` and
README. MotionSites' [terms of service](https://motionsites.co/terms-of-service), as read on 2026-12-18, allow
publishing the websites built from its prompts and forbid republishing the prompts, their source code or their media.
This repository contains none of those: the code of each site was written for it. To build from a template yourself,
get it from MotionSites.

## Fonts

Fonts are installed from [Fontsource](https://fontsource.org) packages and bundled at build time. All are under the
SIL Open Font License 1.1. Each licence text, with its copyright line, is in
[`public/licenses/fonts/`](public/licenses/fonts) and is published with the built site.

| Family | Copyright |
| --- | --- |
| Bowlby One | 2011 Vernon Adams |
| Bricolage Grotesque | 2022 The Bricolage Grotesque Project Authors |
| Instrument Sans | 2022 The Instrument Sans Project Authors |
| Inter Tight | 2022 The Inter Project Authors |
| JetBrains Mono | 2020 The JetBrains Mono Project Authors |
| Noto Serif Display | 2016 Google Inc. |
| Sorts Mill Goudy | 2010 Barry Schwartz |

## Libraries

Runtime libraries are listed in `package.json` with their versions, each under its own licence. The build writes the
licence text and copyright line of every library bundled into the scripts to `licenses/libraries.md`, published with
the built site.

| Library | Licence |
| --- | --- |
| React, React DOM | MIT |
| Motion | MIT |
| Hugeicons (free icons) | MIT |
| GSAP, @gsap/react | [GSAP standard "no charge" licence](https://gsap.com/standard-license) |

GSAP is free to use in websites, but its licence is not an open source one. Read it before reusing a site that
depends on GSAP in a product of your own.
