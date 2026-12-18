# Site contract

Every folder in `sites/` whose name is a lowercase slug is one site of the catalog. The gallery at `sites/index.html`
reads each site's `site.json` and `poster.jpg`, so a new site appears without touching shared code.
`tests/contract.test.mjs` enforces what follows.

## Layout

```
sites/<slug>/
  index.html        entry page: lang, title, meta description, theme-color, favicon, <div id="root">
  favicon.svg       the site's own mark, linked from index.html as ./favicon.svg
  site.json         metadata shown in the gallery (see below)
  poster.jpg        1440 x 900 capture of the first screen, written by `pnpm shots <slug> --poster`
  README.md         design notes: concept, palette, type, motion, components, credits
  tsconfig.json     { "extends": "../../tsconfig.base.json", "include": ["src"] }
  src/
    main.tsx        fonts, styles and the React root
    App.tsx         page composition
    styles.css      `@import 'tailwindcss' source('..');` plus the site's `@theme` tokens
    sections/       one file per page section
    components/     pieces written for this site
    reactbits/      React Bits components copied by `pnpm rb:add <slug> <Name>`
    lib/            pure logic with `*.test.ts` next to it
    assets/         images and other media that belong to the site
```

## site.json

```json
{
  "slug": "example-site",
  "name": "Example",
  "tagline": "One line a visitor would read under the logo.",
  "industry": "Sector · Speciality",
  "summary": "Two sentences for the gallery: what the site is for and what makes it distinct.",
  "order": 1,
  "style": ["Two or three style words"],
  "palette": ["#000000", "#ffffff", "#ff6a3d"],
  "fonts": ["Display face", "Text face"],
  "stack": ["React", "TypeScript", "Tailwind CSS", "React Bits", "Canvas"],
  "reactBits": ["CountUp", "SpotlightCard"],
  "highlights": ["Three or more concrete things worth trying on the page"],
  "credits": {
    "template": { "name": "Template name", "by": "MotionSites", "url": "https://motionsites.co/?prompt=..." }
  }
}
```

`reactBits` must match the files in `src/reactbits/` exactly, and every copied component must be imported somewhere.

## Rules

1. **Fictional brand.** No real company, client, person, phone number or address.
2. **Nothing leaves the browser.** No form posts, no analytics, no calls to external services, nothing kept in
   storage or cookies. Demo actions say so on screen ("Demo cart, nothing is charged"). The build adds a content
   security policy to every page that blocks connections, form posts and files from other hosts, and the tests fail
   if a built file names a host that is not on the allow-list in `tests/contract.test.mjs`.
3. **Own media only.** Draw it in code, or use media whose licence allows redistribution and list it in the site
   README. Never link or copy template preview media.
4. **Credit the template.** The footer carries "Template by motionsites.co" linking to https://motionsites.co.
5. **Motion with an off switch.** Honour `prefers-reduced-motion` in the styles and in the scripts, pause work that
   is off screen or in a hidden tab, and cap canvas pixel ratio at 2.
6. **Usable by keyboard and on a phone.** Visible focus, labelled controls, text contrast of at least 4.5:1, no
   horizontal scroll at 390 px.
7. **Focused files.** At most 800 lines per file you write. Every module in `src/lib` has a `*.test.ts` beside it.
8. **Licences travel with the site.** A new font needs its licence text in `public/licenses/fonts/<family>.txt`,
   copied from the `LICENSE` file of its Fontsource package. Copied React Bits files keep their header comment. The
   build writes the licence of every library bundled into the scripts to `licenses/libraries.md`; a package listed in
   `dependencies` and absent from that file is unused and should be removed.

## Commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | Serves the gallery and every site at http://127.0.0.1:5180/ |
| `pnpm build:site <slug>` | Builds one site alone into `.tmp/dist-<slug>` |
| `pnpm typecheck [slug]` | Type-checks everything, or one site |
| `pnpm rb:add <slug> <Name...>` | Copies React Bits components into the site. A file already there is kept; add `--update` to replace it |
| `pnpm shots <slug> [--poster]` | Captures desktop and mobile while scrolling, reports console errors and overflow |
| `pnpm shots <slug> --built` | The same against `dist/`, as it will be published, with the content security policy on |
| `pnpm check` | Type-check, full build and all tests |
