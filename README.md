# Web Showcase

Example websites for different industries. Each one has its own palette, typography and motion, and each starts from
a different brief. The brands are invented; the code is here to read.

## Sites

The gallery lists every site with its industry, palette, typefaces and the components it uses. Open a site from the
gallery, or go straight to its folder in [`sites/`](sites).

## Run it

You need Node.js 22.18 or later and [pnpm](https://pnpm.io).

```sh
pnpm install
pnpm dev
```

Open http://127.0.0.1:5180/ for the gallery. Each site lives at `/<slug>/`.

```sh
pnpm check   # type-check, build and run the tests
```

## Add a site

1. Create `sites/<slug>/` following the [site contract](docs/site-contract.md).
2. Copy the React Bits components you need with `pnpm rb:add <slug> <Name>`.
3. Capture the gallery poster with `pnpm shots <slug> --poster`.
4. Run `pnpm check`.

The gallery picks the site up from its `site.json`.

## How the sites are made

Each hero starts from a [MotionSites](https://motionsites.co) template and is rebuilt in React and TypeScript. The
rest of the page is designed around it: sections, copy, interactions and data are written for that site. Animated
components come from [React Bits](https://reactbits.dev) and are adjusted to each palette. Illustrations and
backgrounds are drawn in code unless a site's README says otherwise.

These are concept sites. Nothing you type is sent anywhere, and no order, booking or account is created. Every built
page declares a content security policy that allows no connections, no form posts and no files from other hosts. The
policy lives in the page itself because GitHub Pages serves no custom headers, so it cannot stop another site from
showing these pages inside a frame; with no accounts and nothing to submit, such a frame has nothing to take.

## Licence and credits

The code written for this repository is under the [MIT licence](LICENSE). That licence does not cover the React Bits
components in `sites/*/src/reactbits/`, which may be used as part of these sites but not redistributed on their own,
nor the fonts and libraries the sites depend on. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for each one's
terms. The licence texts are published with the built site, under `licenses/`.
