[CALMness](../README.md) › [Docs](README.md) › Brand book · [Components](components/README.md) · [Live demos](https://ayansasmal.github.io/calmness/)

# CALMness

**Common App Language & Motion**, built from **N**uance, **E**lements, **S**urfaces and **S**pacing.

CALMness is a design system for personal and home apps: Fintuition (money), Sous (groceries), Pip (the Raspberry Pi home companion) and whatever comes next. One set of tokens, components and motion runs on four screens: iPhone, 12.9" iPad, the 7" Pi kiosk (Chromium) and a 16" MacBook.

Source: `github.com/ayansasmal/calmness`, with packages `@calmness/tokens` and `@calmness/css` (stylesheet plus dependency-free behaviours). A live demo is in `demo/index.html` and the Pi screen in `demo/pip-kiosk.html`.

## Principles

These are the tie-breakers. When two good options compete, the higher principle wins.

1. **Calm before clever.** One accent per screen, grey everywhere else. A screen has at most one primary button. If something needs a second colour to stand out, it probably needs less around it instead.
2. **Readable from across the room.** Atkinson Hyperlegible Next, 16px body minimum (20px on the Pi, where nothing is under 18px), tabular numbers for money, every text pair at 4.5:1 or better in both themes. Off-black on off-white, never pure black on pure white. **Nothing important needs a tap:** on a phone, the numbers in a chart are printed; the tooltip only adds detail.
3. **One system, four screens.** Devices change *density*, not design. The same component gets taller targets and more padding on touch and the Pi. It is never redrawn per device.
4. **Native first, nothing to install.** Built on `<dialog>`, `popover`, `<details>`, scroll-snap, `@starting-style` and View Transitions. The behaviours script has no dependencies, so the same files work in React, plain HTML and the Pi kiosk.
5. **Motion explains, never decorates** (the one exception is the slow drift of a background pattern, which people can turn off). Animate only to show where something came from or went. Things enter slower than they leave. Only `transform`/`opacity`-type properties move, so the Pi stays at 60fps. Everything respects Reduce Motion.
6. **Words are interface.** Verb-first buttons in sentence case ("Cancel subscription", never "OK"), Australian English, and numbers that state their sign (+$120, −$84.12).
7. **One hero per screen.** The number the screen is about is bigger, and it is the only glass card. Everything else is equal and quiet.
8. **Earn a place in the system.** A pattern joins CALMness when two apps need it. One-off screens stay in their app until then.

Where these came from: principles as tie-breakers (EightShapes, Smashing), "decide what belongs in the system" (GitHub Primer), content as a first-class layer (Shopify Polaris), tokens as a shared language and exits faster than entrances (Atlassian), multi-brand from one core (as large multi-brand design systems do), 12-step colour roles (Radix).

## Voice and content

- Plain, warm and short. Say the fact, then what to do: "Eating out is at 88%. $48 left for 12 days."
- Sentence case everywhere: headings, buttons, tabs, labels.
- Buttons are verbs that name the result: "Save budget", "Show 42 results", "Keep it".
- Errors say how to fix it: "February only has 28 days in 2027", not "Invalid date".
- Money: `$1,284.50`, a true minus sign (−) and an explicit plus (+) on gains. Dates: "18 Dec", "Saturday 19 December". Times: "8:12".
- No exclamation marks, no emoji in product UI, no "Oops".

## Colour

Every colour comes from a 12-step scale, and each step has one job (adapted from Radix):

| Steps | Job |
|---|---|
| 1–2 | App and subtle backgrounds |
| 3–5 | Element fills: normal, hover, pressed/selected |
| 6–8 | Borders: subtle, element, strong/focus |
| 9–10 | Solid fills: normal, hover |
| 11–12 | Text: secondary, primary |

**Neutrals** are cool slate (`calm-slate-1…12`). **Semantic aliases** are what components use: `calm-page`, `calm-surface-1` (cards), `calm-surface-2` (popovers, dialogs), `calm-surface-sunken` (wells, tracks), `calm-ink`, `calm-ink-muted`, `calm-ink-faint` (the quietest text: placeholders, section labels), `calm-line-subtle`, `calm-line`, `calm-line-control` (fields, 3:1), `calm-line-strong`, `calm-focus`.

**App accents.** Components only ever read `calm-accent-1…12` and `calm-on-accent`. Set `data-app` on `<html>` (or any container) to re-point them:

| `data-app` | Scale | Why |
|---|---|---|
| `calm` (default) | indigo | quiet, trustworthy, for shared tools |
| `fintuition` | tide | a deep sea-teal: the trust of blue with calm energy |
| `sous` | sage | fresh and grounded, like herbs |
| `pip` | ember | warm amber that reads like a lamp on a dark screen at night |

**Accent themes (default only).** Two extra themes re-tint the CALMness default, for shared tools that are not one of the apps: **purple** (`calm-iris-*`) and **orange** (`calm-tangerine-*`). Set `data-accent="purple" | "orange"` where there is no `data-app` or `data-app="calm"`, or call `Calm.setAccent('purple')`; `Calm.setAccent(null)` removes it. Inside an app (`fintuition`, `sous`, `pip`) `data-accent` is ignored, so every app keeps exactly one accent. Both pass the same contrast checks. Orange takes dark text on its solid fill in both themes.

**Patterns.** `data-pattern` on `<html>` puts a living background behind the page, in the app's accent. Fintuition has `money` (coins and notes falling), Sous has `meadow` (plants in a breeze), Pip has none. Any app can also use `clouds`, `ridges`, `waves`, `ribbon`, `contours`, `startrails`, `seigaiha`, `dots` or `wash`. Everything moves one way for ever, slowly, the way the real thing would; `Calm.setPatternMotion(false)` stops it, and so does Reduce Motion. Each is a set of tokens (`--calm-pattern-money-1`…, `-strength`). `data-glass` lets a summary card or the docked menu show it; tables, detailed charts and forms stay solid. See Patterns.

**Status**: `calm-success*` (green), `calm-warning*` (amber), `calm-danger*` (red), each as a solid fill, a `-soft` tint and an `-ink` text colour. **Money**: `calm-gain` and `calm-loss`, always paired with ▲/▼ or +/−, so colour is never the only signal. Colour follows the meaning, the arrow follows the direction: spending that falls is a down arrow in gain (`data-good="down"` on a [Stat](components/Stat.md)).

**Chart palette.** For categories (Fintuition's spending split) use `calm-chart-1…7`, in order: blue, teal, mint, violet, purple, magenta, and slate for "Other". Every pair stays distinct (CIEDE2000 ≥ 10.8) under protanopia, deuteranopia and tritanopia simulation in both themes; every colour is at least 3:1 against `calm-surface-1`; and none sits near the warning amber or the gain/loss colours, so a category never reads as a status. Colour is still never the only signal: label each series, and pair it with its category icon.

| Token | Light | Dark |
|---|---|---|
| `calm-chart-1` | #6593cc | #a4ceff |
| `calm-chart-2` | #008089 | #009a99 |
| `calm-chart-3` | #00a38a | #00d1b0 |
| `calm-chart-4` | #7858db | #9b61ea |
| `calm-chart-5` | #6f22aa | #cc84ff |
| `calm-chart-6` | #b00262 | #d84c7d |
| `calm-chart-7` | #4b5361 | #b0baca |

More than seven categories? Group the smallest into "Other" (chart-7) rather than inventing an eighth colour.

**Themes.** Light and dark are both first-class. With no `data-theme` the OS setting decides; set `data-theme="light" | "dark"` to force one. The Pi runs dark.

Contrast is checked for every accent in both themes: steps 11 and 12 on steps 1–3, `ink-muted` on page and cards, and `on-accent` on step 9 all pass 4.5:1 (lowest pair 4.51:1).

## Typography

### The font: Atkinson Hyperlegible Next

CALMness uses one typeface everywhere: **Atkinson Hyperlegible Next**, made by the Braille Institute of America with Applied Design. It was designed for readers with low vision: letters that are easy to confuse are deliberately made different (capital I, lowercase l and the number 1; capital O and zero; rn and m; b and d). That matters most for what CALMness shows: amounts, dates, train times and codes read at a glance.

*Next* is the 2025 version of the original (2019). It has seven weights (Light to ExtraBold) in upright and italic, a variable version, and support for over 150 languages.

| | |
|---|---|
| **Files we ship** | `fonts/atkinson-hyperlegible-next-latin-wght-normal.woff2` (upright) and `…-wght-italic.woff2` (italic) |
| **Format** | Variable WOFF2, one file per style, weights **200–800** |
| **Character set** | Latin subset (English plus Western European accents) |
| **Weights we use** | 400 body · 500 charts and small labels · 600 titles, labels and buttons · 650–700 emphasis and big numbers |
| **Loading** | `@font-face` with `font-display: swap`: text appears at once in a system font, then switches when Atkinson arrives |
| **Licence** | SIL Open Font License 1.1: free for any use, including commercial; the licence travels with the files (`fonts/OFL.md`) |

### Fallbacks

```css
--calm-font-sans: "Atkinson Hyperlegible Next", "Source Sans 3", "Nunito", system-ui, -apple-system, "Segoe UI", sans-serif;
--calm-font-mono: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
```

- **Source Sans 3** (Adobe, weights 200–900) and **Nunito** (weights 200–1000) are also shipped as variable WOFF2, Latin subset, under the same OFL licence. They fill in any character Atkinson's Latin subset doesn't have, so text never drops to a mismatched system font halfway through a word.
- Then the device's own font (San Francisco on Apple devices, Segoe UI on Windows).
- **Monospace** (shortcut keys like ⌘K, codes) uses the system monospace font.

### Where it comes from in code

- `components/bundle.css` and `@calmness/css/dist/calmness.css` already include the `@font-face` rules and point at `fonts/`.
- `tokens.css` (design system) also starts with the font faces, so anything using the tokens gets the font.
- On its own: `@calmness/css/fonts.css`.
- Charts measure their labels with the same font, so axis labels never collide.

### Type scale

| Style | Size / line | Use |
|---|---|---|
| `calm-display` | 40 / 44, 600 | ambient clock, hero numbers |
| `calm-title-1` | 28 / 34, 600 | page titles |
| `calm-title-2` | 22 / 28, 600 | section titles |
| `calm-title-3` | 18 / 24, 600 | card titles |
| `calm-body` | 16 / 26, 400 | reading text |
| `calm-callout` | 15 / 22 | dense rows on MacBook |
| `calm-label` | 13 / 16, 600 | controls, tabs, badges |
| `calm-caption` | 13 / 18 | metadata, hints |
| `calm-numeral` | 32 / 36, 600 | money and KPIs (tabular) |

Every style is a CSS shorthand token (`font: var(--calm-title-2)`), with letter-spacing in `--calm-title-2-tracking`. The Pi kiosk density raises body text to 20px, labels and captions to 18px, and controls to 72px, for reading across a room.

### Rules

- Lines of 65–75 characters at most; headings use `text-wrap: balance`.
- Any number that can change or line up in a column uses `.calm-num` (tabular figures), so amounts don't jiggle as they update.
- Zero carries a slash in this font. Keep it: it's what makes $1,000 unmistakable from $1,OOO.
- Never fake bold or italic: the real weights and italics are in the files.
- Don't swap the font per app. The accent colour changes between Fintuition, Sous and Pip; the voice stays the same.

## Spacing, shape and depth

- **Spacing** is a 4px grid: `calm-space-1` (4) to `calm-space-16` (64). Card padding, gaps and control sizes come from the density layer, not hard-coded numbers.
- **Corners are soft**: `radius-sm` 8px for controls, `radius-md` 12px for cards and tiles, `radius-lg` 16px for dialogs, sheets and slides, `radius-xl` 24px for Pi panels, and `radius-full` for pills, switches and rings.
- **Layers** have names, low to high: `calm-layer-raised`, `bar`, `menu`, `drawer`, `over`, `toast`. Dialogs, sheets and popovers sit above all of them, in the browser's top layer. Never write a bare `z-index` for anything that floats.
- **Depth** is mostly borders. `shadow-1` lifts a card off a busy page, `shadow-2` is for hover and popovers, `shadow-3` for dialogs and sheets. Dark mode shadows add a faint white rim so edges stay visible.

## Density: one attribute per device

| `data-density` | Device | Control | Min target | Row | Body |
|---|---|---|---|---|---|
| `compact` (default) | 16" MacBook | 34px | 28px | 40px | 15px |
| `comfortable` (automatic on touch screens) | iPhone, 12.9" iPad | 44px | 44px | 52px | 16px |
| `kiosk` | 7" Pi, 720×1280 portrait | 72px | 72px | 80px | 20px |

Add `data-kiosk` on the Pi to hide the cursor, disable text selection and tap highlights, and stop overscroll bounce. `data-night` dims and warms the whole screen.

Layout breakpoints: below 860px the side nav becomes a drawer; below 560px top navs hide (`data-hide-sm`), heroes centre with full-width stacked buttons, and segmented controls can go full width (`data-block-sm`).

## Motion

| Token | Value | Use |
|---|---|---|
| `calm-dur-instant` | 90ms | hover and press feedback, exits of menus and tooltips |
| `calm-dur-fast` | 150ms | toggles, tab and segment indicators |
| `calm-dur-base` | 220ms | popovers, accordions, toasts; exits of dialogs |
| `calm-dur-slow` | 360ms | dialogs and sheets entering, carousel slides, tile fills |
| `calm-dur-reveal` | 600ms | scroll reveals, rings and bars filling |
| `calm-ease-out` | (0.2, 0.8, 0.2, 1) | anything arriving |
| `calm-ease-in` | (0.4, 0, 1, 1) | anything leaving |
| `calm-ease-in-out` | (0.65, 0, 0.35, 1) | anything moving across (indicators, carousel) |
| `calm-ease-spring` | (0.34, 1.32, 0.64, 1) | a small overshoot for switches and nav icons only |

Rules:
- **Enter slower than you leave.** Dialogs come in over 360ms and leave in 220ms; menus come in over 220ms and leave in 90ms.
- **Nothing moves linearly.** Colour fades can be linear; movement always eases.
- **Small distances.** Reveals travel 12px, toasts 16px, dialogs scale from 96%.
- **Once.** Scroll reveals and number roll-ups run the first time only.
- **Autoplay only on the Pi**, and it pauses on touch, hover or focus.
- **Reduce Motion** sets every duration to near zero, stops shimmer, drift and autoplay, and shows content in its final state.

What moves, and how:

| Pattern | Motion |
|---|---|
| Buttons | hover tint; press to 0.98 |
| Cards (MacBook) | lift 2px and shadow-2 on hover |
| Switch | knob springs across, stretches while pressed |
| Tabs, segmented control | indicator glides to the selection |
| Device tile | accent floods in from the touch point |
| Dialog | fades and scales in from 96% |
| Sheet | rises from the bottom on iPhone and Pi; slides from the right on iPad and MacBook |
| Toast | slides up; swipe sideways to dismiss |
| Accordion | height animates open (Chromium), content fades up |
| Reveal | fades up 12px when first scrolled into view, 40ms stagger |
| Stat | number rolls up over 900ms |
| Carousel | snap scrolling; neighbours scale to 94%; dots stretch into a pill |
| Calendar | month grid slides 16px in the direction of travel; picked day pops in with a small spring |
| Footer links | underline grows from the left on hover |
| Page change | View Transitions cross-fade (`Calm.transition(fn)`) |

## Charts

Charts are part of CALMness, not a library on the side: SVG drawn by `calmness.js` (no dependencies), styled only with tokens, so they follow light/dark and the app accent without re-rendering.

| Type | Use it for |
|---|---|
| `line`, `area` | Trends over time: balance with a dashed forecast, net worth, temperature. Targets (`lines`), shaded ranges (`bands`) and markers (`marks`, e.g. Today). Stacked areas for parts over time. |
| `bar` | Amounts by month or category: grouped, stacked (with a Total), combo with a line (spent against budget), or `horizontal` for rankings. |
| `donut`, `pie` | Parts of a whole, at most seven slices. Total in the middle; the legend shows each value and share. |
| `sparkline` | A tiny trend next to a number, in a Stat or a table row. |
| `gauge` | One value against a limit, coloured by `bands` (budget used). |
| Meter (`Calm.meter`) | One total split into parts, like a storage bar: spending against a budget, with the rest left empty and a legend of values. Not a `Calm.chart` type, because it has no axes; see [Meter](https://github.com/ayansasmal/calmness/blob/main/docs/components/Meter.md). |
| `heatmap` | A calendar of days (daily spending, sleep). |
| `scatter` | Two numbers per item; `r` per point makes a bubble chart. |

```js
const chart = Calm.chart('#balance', { type: 'area', data: { labels, series: [{ name: 'Balance', values, forecastFrom: 18 }] }, options: { format: 'currency' } });
chart.update(newData);          // morphs
chart.push('2026-12-20', [9120]); // live data
```

Or declaratively: `<div data-calm-chart="bar" data-stacked data-format="currency"><script type="application/json">{"labels": […], "series": […]}</script></div>`.

**Rules.**
- One series uses the app accent; several use `calm-chart-1…7` in order. Use `gain`/`loss` only when the series means up-is-good or down-is-good (a sparkline beside a delta), never as a category colour.
- Formats: `currency` (AUD, cents only when needed, compact on axes), `percent`, `unit:°`, or a function. Dates in labels (`2026-12-19`, `2026-12`, `2026-12-19T08:00`) are formatted for you.
- Every chart is interactive: hover or drag for a crosshair and tooltip, tap a legend key to hide a series, focus it and use the arrow keys. `calm:select` fires on click or Enter, `calm:toggle` on a legend key.
- Motion: lines draw left to right and bars grow once when the chart scrolls into view (700 ms, ease-out); updates morph in 360 ms. Reduced motion skips both.
- Size: line, area and bar charts are 240px tall (200px under 420px wide); donuts up to 220px; set `height` to change it. Long series are thinned to about one point per pixel, so 5,000 points stay smooth on the Pi.
- Every chart needs a title in its card. A chart is never the only place a key number appears.

## Accessibility and voice

Voice in CALMness is built on accessibility, not beside it. Every visible button, link, tab, chip and field is a voice command, named by its **accessible name**: the name screen readers read and Apple Voice Control listens for. A control with a good name is speakable with no extra work; a control without one can't be spoken to, so the bug shows up at once.

**Rules**
1. **Every control has a name.** Use real elements (`<button>`, `<a href>`, `<label>` + `<input>`); ARIA only when HTML has nothing for it.
2. **Visible text first.** `<button>Save 3</button>`, not `<button aria-label="Save 3">`. The visible words are the name.
3. **Label in name (WCAG 2.5.3).** If you do add `aria-label`, it must contain the visible text (`JM, profile and theme` for a button showing "JM"). People say what they see.
4. **Icon-only controls get a name and a hint.** `aria-label="Search"` plus `data-calm-tip="Search"` (or `title`), so people can find out what to say.
5. **Name the thing, not the action alone.** Chip removers are `Remove Weekends`, not `Remove`, so "remove weekends" works.
6. **Extra phrasings** go in `data-calm-say="pin|save view"`. Controls that must never be spoken to get `data-calm-voice="off"`.
7. **Announce state changes** politely: `Calm.voice.announce('Saved 3 purchases')` uses one `aria-live` region.

**How commands resolve** (`Calm.voice.run(text)`)
- Leading verbs are ignored: "tap", "press", "open", "go to", "show", "select".
- An exact name wins. Close names are matched fuzzily, so misheard words still work ("purpel" → Purple).
- Controls on screen win over ones that aren't: say what you see.
- Several equally good matches → nothing happens yet; numbers appear on those controls and you say or type the number. "Show numbers" numbers everything on screen; Esc or "hide numbers" clears them.
- Long requests that aren't a control name ("eating out last 3 months") return `none` for the app's intent layer.
- "Back" goes back. Open dialogs and sheets are the only scope while they're open.

**Speech engine.** None is built in, so nothing listens by default. Plug one in with `Calm.voice.setEngine({ start(handlers), stop() })`: send `handlers.partial(text)` while speaking (drives the live transcript, as `calm:transcript` events) and `handlers.final(text)` at the end (runs the command). The intended engine is local Whisper on your own Mac. `Calm.voice.engines.webSpeech()` exists for quick tests, but browsers may send audio to Apple or Google. Without an engine the mic becomes a keyboard: typed text goes through the same `run()`.

**Talk button.** `.calm-talk` is the one way to talk in every app: hold for one command, swipe up (or tap, then Keep listening) to stay on, one tap to stop. It never listens by itself; it tells the app when to start and stop (`calm:listenstart`, `calm:listenstop`) and always shows "Listening" in words while it is on. See TalkButton.

**Checks.** `npm run check` fails the build when a control has no name, or its name doesn't contain its visible label, or an icon-only button has no visible hint. `Calm.voice.audit()` runs the same checks on a live page, including controls created by scripts.

## Navigation and privacy

**Three inputs.** Every app on every device has the same three: **Home** (what matters today), the **mic or ask bar** (go anywhere by saying or typing it), and **All**. All opens every place in the app in a pointed bubble (see AllMenu): pins first (any page, pinned from its title or from the menu's Edit), then three per section with "All 9 categories ›" sliding a second level in, recent views, and Settings, divided by thin lines with small section names. A search at the top finds any place across both levels, by name or by other names. It isn't a separate page, so you never lose your place. On a desktop, All is a sidebar instead (`data-dock-at`), because hidden navigation is hard to find there: the app's icon and name go Home, search comes first, then pins the person can drag to sort. It folds to a strip that keeps the pins and their names. Inside a view, a trail of where you came from replaces Back.

**Voice first on touch, typing as the fallback.** Search boxes (SearchField) are a search input with a mic. On phones and touch-only screens, tapping one listens and your words appear in it live; the keyboard button, or any failure (no engine, mic blocked, nothing heard), switches to typing and keeps what was heard. With a keyboard (iPad with trackpad, Mac) typing is the default.

**Choosing from lists.** More than about 7 options gets a Combobox (search, then pick); lists people grow (categories, merchants) get ComboboxCreate, which adds "+ Add 'x'" when nothing matches exactly and lists close matches first so nothing is added twice. Voice can pick but never adds; adding waits for a tap. On phones both open as a sheet that's already listening.

**Hide amounts.** Any app with money puts `data-calm-privacy` on `<html>` and an eye button on screen (see PrivacyToggle). Amounts are hidden until the eye is turned off, and the choice is remembered on the device. Masking works by text pattern: every "$1,500" becomes "$•••" and every "0.0111 BTC" becomes "••• BTC", including text added later, so a new screen needs nothing extra as long as each amount is written as one string. Anything else private gets `data-calm-sensitive`. The page stays blank until masking starts, so real figures never flash. Voice works too: "hide amounts", "show amounts".

**Helping people find things.** Ask reaches what people already know about; seeing things is how they find the rest. So places never opened on this device carry a quiet dot, the ask bar offers up to three suggestions ranked by what matters now and what's unfamiliar, a search miss offers the closest places, and a toast after Ask says where the screen lives. CALMness draws and ranks; the app remembers. See [Help people find things](https://github.com/ayansasmal/calmness/blob/main/docs/patterns/finding-things.md).

**Wide screens.** Reading pages keep a 1200px column. Dashboards use a Board in `data-width="full"` or `"wide"` content: it adds columns and grows the tiles and their charts as the window widens, measured on its container so a window beside other apps lays out like a MacBook. Past 2000px of window width, type and spacing grow a little (about 6%, then 12% past 2600px).

## Iconography

Lucide (ISC licence), outline, 1.75 stroke, sized at 1.25em by default so icons follow the text size. Write `<i data-icon="train-front"></i>` and the behaviours script swaps in the SVG, or call `Calm.icon('wallet')` for a string. The icons bundled (including finance categories: `shopping-cart`, `utensils`, `car`, `bus`, `credit-card`, `landmark`, `repeat`, `plane`, `camera`, `zap`, `wifi`, `shield`, `gift`, `banknote`) are listed in `Calm.icons`; add more from lucide.dev into `scripts/icons.json`. Icons inherit `currentColor`.

## Using CALMness

There are two ways in. Both are self-contained: nothing else defines a `--calm-*` variable or a font.

**Design-system files (this project).** `tokens.css` is generated from `tokens.json` and holds the `@font-face` rules plus every token, with a light block, a dark block and a follow-the-OS block. `components/bundle.css` already contains the fonts and tokens (in `@layer calm.tokens`), the core components and the candidates, so it works on its own; `components/bundle.js` is the behaviours script.

```html
<link rel="stylesheet" href="tokens.css">                  <!-- fonts + tokens only, e.g. for your own CSS -->
<link rel="stylesheet" href="components/bundle.css">       <!-- or this alone: fonts + tokens + components -->
<script src="components/bundle.js"></script>               <!-- window.Calm, auto-initialises -->
```

**Packages (repo).**

```html
<html lang="en-AU" data-app="fintuition">   <!-- accent -->
<link rel="stylesheet" href="@calmness/css/dist/calmness.css">              <!-- fonts + tokens + core components -->
<link rel="stylesheet" href="@calmness/css/dist/calmness.candidates.css">   <!-- only if you use Hero, Footer or MediaCard -->
<script src="@calmness/css/dist/calmness.js"></script>                       <!-- behaviours, auto-initialises -->
```

`@calmness/tokens/tokens.css` is the variables alone (no fonts); pair it with `@calmness/css/fonts.css` if you build your own components.

- Components are classes (`calm-btn`, `calm-card`…) plus data attributes for variants (`data-variant`, `data-tone`, `data-size`).
- The script wires everything on load and watches for new nodes. Its API: `Calm.init(root)`, `Calm.toast({title, body, tone, duration})`, `Calm.transition(fn)`, `Calm.setTheme('light'|'dark'|'auto')`, `Calm.setApp(name)`, `Calm.setAccent('purple'|'orange'|null)`, `Calm.setPattern(name|null)`, `Calm.setPatternMotion(on)`, `Calm.setPatternSpeed(1)`, `Calm.setDensity(name)`, `Calm.icon(name)`.
- Components report changes as DOM events: `calm:change`, `calm:select`, `calm:sort`.
- **React and other renderers.** `calmness.js` changes the DOM: it swaps `<i data-icon>` for SVG and sets `aria-pressed`, `aria-selected` and `aria-checked` on segmented controls, tabs and switches. React would then fight it. So the planned `@calmness/react` wrappers own their state and render icons themselves (`<Icon name="wallet"/>` from the same `icons.json`), and wrap their root in `data-calm-managed`. Anything inside `[data-calm-managed]` is skipped by `calmness.js` entirely, including nodes added later. Outside it (plain HTML, htmx) the script behaves as before.
- Tooltips (`data-calm-tip`) appear **below** their component and flip above near the bottom of the screen; in the collapsed side nav they appear to the right.
- Dates: `<input data-calm-date>` (single) or `data-calm-date="range"` opens a calendar popover on MacBook and iPad, and a bottom sheet on phones. Weeks start on Monday.
- Nesting: an element with both `data-app` and `data-theme` keeps its own accent even inside another app (used for the Pi preview inside other pages).
- In TypeScript, colours, spacing, radius and motion are in `@calmness/tokens` (`color['chart-1'].light` and so on). The W3C DTCG source is `packages/tokens/tokens.json`, and `npm run build` regenerates everything.

### Core and candidates

Principle 8 says a pattern joins the system once two apps need it. **Hero, Footer and MediaCard** are website patterns no app uses yet, so they are **candidates**: documented and previewed, but shipped in `calmness.candidates.css`, outside the core stylesheet. Promote one by moving its CSS into the core when a second app adopts it. The navigation pieces for finding things (other names, not-opened dots, docked All, Suggestions, toast routes) are candidates too: they ship in the core files because they extend the All menu and toasts, but only Fintuition uses them so far, and the [pattern page](https://github.com/ayansasmal/calmness/blob/main/docs/patterns/finding-things.md) says so. **Carousel** stays in the core: Sous's tips and Pip's ambient screen both use it, and AmbientPanel depends on it.

## Scope and what's next

- **Accessibility**: now a requirement, because voice depends on it (see Accessibility and voice). Real `<button>`, `<dialog>` and `<details>` elements, visible focus rings, contrast-checked colours, named controls and polite announcements.
- **Next**: thin React wrappers (`@calmness/react`, including a `<Chart>` that owns its instance), a SwiftUI token export if the Watch app goes ahead.
