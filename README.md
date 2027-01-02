# CALMness

**Common App Language & Motion** — built from **N**uance, **E**lements, **S**urfaces and **S**pacing.

**[Docs](docs/README.md)** (brand book and every component) · **Live demos:** https://ayansasmal.github.io/calmness/ (components, the voice-first concept, app mockups and the Pi kiosk). They are published from `main` by `.github/workflows/pages.yml`.

One calm design system for every screen at home: iPhone, 12.9" iPad, the 7" Raspberry Pi kiosk (Chromium) and a 16" MacBook. Used by Fintuition, Pip, Sous and whatever comes next.

**What changed:** see the [changelog](CHANGELOG.md).

**Why it works this way:** see the [reference](docs/reference.md) for the research and standards behind it, and where the evidence is thin.

## What's inside

| Path | What |
|---|---|
| `packages/tokens/tokens.json` | **Source of truth** — W3C DTCG tokens: colours in light and dark (with the 7-colour chart palette), background patterns, glass, spacing, radius, shadow, duration, easing, type |
| `packages/tokens/dist/` | Generated `tokens.css` (CSS variables, `--calm-*`) and `tokens.ts` |
| `packages/css/src/` | Core styles (`calmness.css`, `calmness-layout.css`, `calmness-charts.css`, `calmness-talk.css`, `calmness-pattern.css`, `calmness-form.css`), candidates (`candidates.css`), behaviours (`calmness.js`) charts (`calmness-charts.js`) voice (`calmness-voice.js`) and the talk button (`calmness-talk.js`) and pins (`calmness-pins.js`), joined into `dist/calmness.js` |
| `packages/css/dist/` | `calmness.css` (fonts + tokens + core components, self-contained), `calmness.candidates.css` (Hero, Footer, MediaCard), `calmness.components.css` (components only), `fonts.css`, `calmness.js` |
| `packages/css/fonts/` | Atkinson Hyperlegible Next, Source Sans 3, Nunito (all SIL OFL 1.1) |
| `demo/index.html` | Every component, with live app / accent / pattern / theme / density switches |
| `demo/wide.html` | Fintuition's dashboard: one hero, a pattern, a folding sidebar, cards you can arrange |
| `demo/mockups.html` | Fintuition (MacBook), Sous (iPhone), Home (iPad) and Pip (Pi) mockups |
| `demo/pip-kiosk.html` | The Pi kiosk screen at 720×1280 |
| `docs/getting-started.md` | A whole page to copy |
| `docs/README-design-system.md` | The brand book: principles, voice, colour, type, density, motion |
| `docs/components/*.md` | Every component: when to use it, markup to copy, behaviour |
| `docs/reference.md` | The research, standards and judgement calls behind the design |
| `scripts/` | Colour scale generator (OKLCH), token builder, build |

## Use it

```html
<html lang="en-AU" data-app="fintuition">              <!-- calm | fintuition | sous | pip -->
<link rel="stylesheet" href="packages/css/dist/calmness.css">             <!-- self-contained: fonts + tokens + core -->
<link rel="stylesheet" href="packages/css/dist/calmness.candidates.css">  <!-- only for Hero / Footer / MediaCard -->
<script src="packages/css/dist/calmness.js"></script> <!-- no dependencies, auto-initialises -->
```

These attributes do the heavy lifting, on `<html>` or any container:

- `data-app` — re-points `--calm-accent-1…12` (indigo, tide, sage, ember)
- `data-accent` — `purple` or `orange`; re-tints the CALMness default only (ignored inside an app, so each app keeps one accent)
- `data-pattern` — a background pattern in the app's accent (`money` for Fintuition, `meadow` for Sous, and `clouds`, `ridges`, `waves`, `ribbon`, `contours`, `startrails`, `seigaiha`, `dots` or `wash` for any); off by default. See [Patterns](docs/components/Patterns.md)
- `data-density` — `compact` (MacBook, default), `comfortable` (iPhone/iPad, automatic on touch), `kiosk` (Pi)
- `data-theme` — `light` / `dark`; omit to follow the OS. Add `data-kiosk` on the Pi to hide the cursor.

JS API (`window.Calm`): `init(root)`, `toast({title, body, tone, duration})`, `transition(fn)`, `setTheme()`, `setApp()`, `setAccent()`, `setPattern()`, `setPatternMotion()`, `setPatternSpeed()`, `setDensity()`, `icon(name)`. Components emit `calm:change`, `calm:select`, `calm:sort`.

Charts: `Calm.chart(el, { type, data, options })` draws line, area, bar (grouped, stacked, combo, horizontal), donut, pie, sparkline, gauge, heatmap and scatter charts in SVG, with tooltips, legend toggles, keyboard scrubbing and live `push()`. Colours: `--calm-chart-1…7` (colour-blind safe, 3:1 on cards, clear of warning and gain/loss). See the Charts section of `docs/README-design-system.md`.

**Voice:** `Calm.voice.run('remove weekends')` presses any visible control by its accessible name (say what you see), asks with numbers when several match, and returns `none` for questions so your intent layer can take them. Plug a local speech engine in with `Calm.voice.setEngine()`. See Accessibility and voice in `docs/README-design-system.md`.

**React:** wrap framework-rendered UI in `data-calm-managed` and `calmness.js` leaves it alone; the planned `@calmness/react` wrappers own icon rendering and the state of seg, tabs and switch.

## Build

```sh
npm install
npm run build      # tokens.json -> tokens.css / tokens.ts, then dist/calmness.css + calmness.js
npm run demo       # serves the repo; open /demo/
npm run test:visual   # compares how things look with tests/pictures
npm run check      # types, bundle and changelog, accessibility (every control speakable), chart colours
npm test           # behaviour tests in Chrome
```

**Releasing:** bump the version in the three `package.json` files and add an entry to [CHANGELOG.md](CHANGELOG.md), with the design-system build id once it's updated. `npm run check` fails if the version has no entry.

## Principles (short form)

1. Calm before clever — one accent per screen.
2. Readable from across the room — Atkinson, 16px floor, tabular money, 4.5:1 contrast in both themes.
3. One system, four screens — devices change density, not design.
4. Native first, nothing to install — dialog, popover, details, scroll-snap, View Transitions.
5. Motion explains, never decorates — enter slower than you leave; honour Reduce Motion.
6. Words are interface — verbs first, sentence case, signed numbers.
7. One hero per screen.
8. Earn a place in the system — a pattern joins when two apps need it.

Full detail in `docs/README-design-system.md`.

## Licence

Free for personal, not-for-profit use, as long as you don't change the CALMness code. Any other use, including by a business or organisation, needs written permission: [open an issue](https://github.com/ayansasmal/calmness/issues) to ask. Theming through its options, `--calm-*` variables and your own styles is fine. See the [CALMness Licence](LICENSE.md). This makes CALMness source-available, not open source.

Parts made by others keep their own licences ([notices](THIRD-PARTY-NOTICES.md)). Fonts: SIL Open Font License 1.1 (unmodified upstream files). Icons: Lucide (ISC). Neutral scale: Radix Colors slate (MIT).
