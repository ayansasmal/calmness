# Changelog

Every version of CALMness, newest first. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/): while CALMness is below 1.0, a minor version (0.x.0) can change behaviour or types, and a patch (0.x.y) only fixes or polishes.

**Build** is the design-system build id: the version of the CALMness design system that carries this release. Use it when updating a vendored copy (Fintuition's `packages/calmness`).

How to add an entry: bump the version in `package.json`, `packages/css/package.json` and `packages/tokens/package.json`, then add a section below. `npm run check` fails if the current version has no entry.

## [0.16.0] - 2027-01-03

Build `1798895284-0d1a`

Backgrounds that feel alive, and the basics every app needs.

### Added
- **Falling money** (`data-pattern="money"`, for Fintuition): line-art coins that flip with a visible rim, and notes that flutter down at about half the speed.
- **Meadow** (`data-pattern="meadow"`, for Sous): herbs, wheat, dandelions and grass that bend from the root as gusts cross from the left, and seeds on the wind.
- **Clouds** (`data-pattern="clouds"`): three distances, drifting one way.
- **[Notice](docs/components/Notice.md)** (`.calm-notice`): a message that stays until it stops being true. `data-calm-offline` follows the connection.
- **[Form](docs/components/Form.md)** (`form.calm-form`, `Calm.form`): plain messages beside each field and one summary, errors from a server, unsaved changes with a save bar, and a guard before leaving.
- **[Upload](docs/components/Upload.md)** (`.calm-upload`): press, drop or paste, with a list, and limits explained in words.
- **[Link](docs/components/Link.md)** (`.calm-link`) and a skip link (`.calm-skip`).
- **Failed states:** `data-tone="danger"` on an [EmptyState](docs/components/EmptyState.md).
- **Show and hide** on every password field, and styled time fields.
- **Layer tokens** (`--calm-layer-bar`, `-menu`, `-drawer`, `-over`, `-toast`…), used for everything that floats.
- **Pictures as tests:** `npm run test:visual` compares how components and patterns look with `tests/pictures`, in light and dark.

### Changed
- **Patterns move one way for ever.** Nothing swings back or visibly starts again: layers at different speeds give depth, star trails turn, contours are a map you cross, and light passes through dots and seigaiha. Turning motion off now stops it where it is.
- Pattern tokens are now numbered layers: `--calm-pattern-waves-1` (was `--calm-pattern-waves`). `-size` is gone. In TypeScript, `pattern.waves.layers` (was `.image` and `.size`).
- The script draws the pattern as a hidden `.calm-backdrop`, so it needs `calmness.js`.
- The demos: falling money on the dashboard, the meadow in Sous, and a plain background for Pip.

## [0.15.0] - 2027-01-02

Build `1798893705-fe0b`

Backgrounds with some character, the basics that were missing, and text the Pi can actually be read from.

### Added
- **Patterns** (`data-pattern`, [docs](docs/components/Patterns.md)): `contours`, `waves`, `ribbon`, `ridges`, `seigaiha`, `startrails`, `dots`, or `wash` for the soft glow alone. Any app can use any of them, in its own accent, light and dark. Off unless you ask for one.
- **Slow drift:** patterns move slowly on every device. `Calm.setPatternMotion(false)` or `data-pattern-motion="off"` stops it, `Calm.setPatternSpeed(2)` (or `--calm-pattern-pace`) changes the speed, and Reduce Motion always stops it.
- **`Calm.setPattern(name)`** and **`Calm.patterns`** (names and labels) for a settings screen. CALMness doesn't remember the choice; the app does.
- **Pattern and glass tokens:** `--calm-pattern-<name>`, `-size` and `-strength`, `--calm-glass-fill`, `--calm-glass-line`, and `pattern` and `glass` in the TypeScript tokens.
- **Glass** (`data-glass`) on a card, the docked menu or the side nav, when the page has a pattern. No blur, so it costs nothing on the Pi.
- **`--calm-line-control`**, for the borders of fields and search boxes.
- **Checkbox and radio** (`.calm-check`, `.calm-checks`), **Slider** (`.calm-slider`), **Stepper** (`.calm-stepper`) and **long text** (a `<textarea>` in a field).
- **Disabled** looks the same everywhere: fields, switches, segments, tiles and the new controls.
- **`data-good="down"`** on a Stat's delta: spending that falls shows a down arrow in the good-news colour. Also `none`, and `data-size="lg"` for the number the screen is about.
- **`.calm-screen`** on `<body>`: the bottom bar stays at the bottom on a short page.
- **`data-hero`** on a board card, and **`data-lean`** on a header, so a phone doesn't show Home and All twice.
- **[Getting started](docs/getting-started.md)**, markup to copy on every component page, and `npm run check` now fails if an example uses a class or icon that doesn't exist.
- **Reduce Transparency and Increase Contrast** are respected: glass and bars turn solid, and with more contrast the pattern goes and borders darken.

### Changed
- **Field and search borders** reach 3:1 against the page and cards, in both themes (they were about 1.4:1).
- **`--calm-ink-faint`** reaches 4.5:1 on the page and cards (it was about 3.1:1), so placeholders, section labels and chart axes are easier to read.
- **Focus and error borders** reach 3:1 too (`--calm-focus` is now accent step 11), so a focused or wrong field never looks fainter than a resting one.
- **The Pi is bigger** (`data-density="kiosk"`): controls 72px (were 56px), rows 80px, body 20px, and labels and captions 18px (were 13px). Check any kiosk screen that was already full.
- **Cards, tiles and tables on the Pi** have a clearer edge.
- **A switch that is off** is an outline with a grey knob, at 3:1 (it was about 1.4:1).
- **The demos** use one hero, a pattern, and Home, Ask and All on the Pi.

### Fixed
- The All menu stays on screen: near the right edge it ran about 5px off, because it was measured while still opening.
- Tables sort from the keyboard, by voice and with a screen reader, not only by mouse or touch.
- A field's hint and error are announced, and the error no longer becomes part of its name.
- Chart legend keys are 44px tall on touch, as intended.
- On a phone, Arrange no longer mentions a size button that isn't there.

## [0.14.0] - 2027-01-02

Build `1798877781-2421`

Cards you can move and size, a mic that floats, and menu names on two lines.

### Added
- **Cards people can arrange** (`.calm-board` with `data-sizes`, and `Calm.board`): 1 × 1 to 3 × 3, moved with a mouse, a finger, the keyboard or voice. Each card says which sizes and charts suit it. Every change has Undo, and Reset brings back the original. Save `calm:layout` and give it back; CALMness stores nothing. Tested with React redrawing the cards.
- **Columns** on such a board: 2 on a phone, 4 on an iPad, 6 on a laptop, 8 at most. Past that the cards grow.
- **Charts that fill their box** (`height: 'fill'`, automatic on those cards). When room is short the legend goes first, then rows of a ranking, with "+3 more". `keep: 'last'` keeps the latest rows.
- **A floating mic:** `data-float` on a `.calm-bottomnav` keeps only the mic while the sidebar is docked, or `data-placement="float"` on a `.calm-talk` with no bar.

### Changed
- **Long names in the All menu** take two lines, then an ellipsis, in the bubble, the open sidebar and the folded one. Icons still don't move when it folds.

### Fixed
- The "not opened yet" dot on a bottom bar sits by its icon, not at the far edge of a wide bar.

## [0.13.1] - 2027-01-02

Build `1798876906-2d3b`

The sidebar keeps still when it folds.

### Changed
- **Icons don't move.** Open or folded, every icon is in the same place. Folded (now 80px wide, was 88px) it is the same list with each name under its icon, so every place is there, not only the pins.
- **"All…" rows when folded** are three dots with "More", or the name of the page you are on. Pressing one slides the sidebar out at that section. So does typing a letter, straight into Search.
- **One arrow**, always on the edge: level with the app's name when open, halfway down when folded. It fades in where it now is, rather than travelling.
- **Rows are 44px apart** in both states, pins included.
- **Corners match.** The menu's search box has the same corners as other text boxes, and every corner is a `--calm-radius-*` token.

### Fixed
- Dragging a pin works out its place from the distance between rows, so gaps between them don't throw it off.

### Removed
- `.calm-menu__strip`, `.calm-menu__spots`, `.calm-menu__place` and `.calm-menu__fold`, drawn by CALMness in 0.13.0. Apps change nothing unless they style those.

## [0.13.0] - 2027-01-02

Build `1798866219-9804`

The sidebar: fold it, search it, sort it.

### Added
- **App icon and name** at the top of the sidebar (`data-brand`, `data-brand-icon`, `data-brand-href`). They go Home.
- **Folding** (`data-fold`, `data-open-at`): an 88px strip with the app icon, Search, the pins with their names, and the page you are on. The arrow is beside the app name when open and halfway down the edge when folded. Save `calm:fold` (`{ folded }`); `Calm.fold(menu, folded)` does it from code.
- **Search while folded:** the sidebar slides over the page and away again, and the page behind doesn't move.
- **Sorting pins:** drag with a mouse, drag a handle or tap arrows on touch, Alt + arrow keys on a keyboard. Each move has Undo. `calm:pin` carries `moved: true`.
- **[Dashboards](docs/patterns/dashboard.md)**: how people read, open and arrange a dashboard, and how it should move.
- **[Licence](LICENSE.md)**: free for personal, not-for-profit use, unmodified. [Third-party notices](THIRD-PARTY-NOTICES.md) cover the icons, neutral colours and fonts.
- **[Reference](docs/reference.md)**: the research papers, industry studies and standards behind CALMness, and where the evidence is thin. Linked from the README. Now also covers navigation by touch, voice, mouse and keyboard.

### Changed
- **The sidebar returns to its first level** with an empty search once a page is opened. A page that is a level down is named on its row ("All 7 categories · Gifts"). Needs `aria-current="page"` on the place.
- In a sidebar, a long search match is cut short before the place's name is.
- The wording in Edit is now "Tap to pin, drag to sort".

Nothing changes for a menu without the new attributes, apart from sorting and the return to the first level.

## [0.12.0] - 2026-12-27

Build `1798315251-684e`

### Fixed
- **Talk button left the microphone on when removed.** `destroy()` now ends what is running before it stops listening for input: `calm:talkcancel` (`interrupted`) during a hold, `calm:listenstop` (`removed`) while starting or listening. Calls that arrive after `destroy()` do nothing.
- **Talk button in a top bar** follows the density (`--calm-control-h`), so it lines up with the fields beside it: 34px in compact, 56px on the Pi. For a finger it is never under 44px.

### Changed
- Types: `calm:listenstop` can carry the new reason `'removed'`.

## [0.11.0] - 2026-12-26

Build `1798283477-06a1`

One mic, with nothing beside it.

### Changed
- **Talk button:** the lock beside the mic is gone, on phone and in a top bar. Listening is turned on by swiping up, by Space + L, or by **Keep listening** in the panel a tap opens.

### Added
- **Keep listening** (`data-talk-keep`, `talk.keep(el)`): a row for that panel. It says "Stop listening" while on, and hides when listening isn't offered.
- **Ask box panel** (`.calm-ask`, `.calm-ask__panel`): opens under an ask box while it has focus.
- `talk.lock()` turns listening on from a button of your own.

### Removed
- `.calm-talk__lock`. If you use the talk button, add Keep listening to your typing panel, so there is a way in without a swipe.

## [0.10.0] - 2026-12-26

Build `1798283123-ddc5`

Pin the pages you use most.

### Added
- **Pins in All** (`data-pins`): a Pinned section first, filled from any section or level, in the order pinned. Edit turns pins on for every row until Done; with a mouse, the row under the pointer shows one. Five show, the rest are one level in.
- **Pin a page** (`.calm-pin`): a pin beside a page's title, with Undo. With `data-pin-home` it asks where: the All menu, Home, or both.
- **Offer:** `Calm.pins.often(history)` finds the page opened most, and `Calm.pins.offer(id)` suggests pinning it, once.
- Events `calm:pin` and `calm:pinhome`; types `CalmPins`, `CalmPinOptions`, `CalmPinButton`, `CalmPinEvents`. CALMness stores nothing.

### Changed
- Charts ease their highlights, tooltip and slices as intended: eight motion tokens were misspelt, so those transitions did not run.
- A hand-written "Pinned" section still works, but `data-pins` replaces it. Don't use both in one menu.

## [0.9.0] - 2026-12-26

Build `1798282147-4358`

The talk button: hold to talk, or lock listening on.

### Added
- **Talk button** (`.calm-talk`, `Calm.talk`): hold and release for one command; swipe up while holding, or tap the lock, to keep listening; one tap turns it off. A raised round button for a phone's bottom bar, or a mic and lock pair for a top bar (`data-placement="top"`).
- **Keyboard:** hold Space to talk, L during the hold to keep listening, Esc to cancel or turn off. Space is left alone in inputs, buttons, menus and dialogs.
- **Events:** `calm:talkstart`, `calm:talkend`, `calm:talkcancel`, `calm:tap`, `calm:listenstart`, `calm:listenstop` and `calm:talkstate`. `calm:listenstart` fires inside the person's own action, so iPhones allow audio. The button never touches the microphone.
- **States:** starting, listening, a recognised command, unavailable, and off with its reason, all in words and announced.
- Works on DOM a framework renders, including inside `data-calm-managed`. Types: `CalmTalk`, `CalmTalkOptions`, `CalmTalkEvents`, `CalmTalkWords`, `CalmTalkView`.
- Icons: `chevron-up`, `lock-open`, `mic-off`, `square`.

### Changed
- The mockups' bottom bars use the talk button for Ask.

## [0.8.0] - 2026-12-26

Build `1798275472-df51`

The rest of the phone review: lines, the heatmap, touch and the header.

### Added
- **Lines and areas:** on a phone, each line ends with its latest value beside its colour, and a forecast prints the value it starts from. Same `values` option as bars.
- **Headline:** `headline: true` (or `{ value, note }`) puts the number that matters above any line, area or bar chart.
- **Heatmap on a phone:** the latest weeks in bigger cells, with a line saying which day is busiest and the highest value (`summary`).
- **Header with an ask field:** `calm-header__ask` moves to its own line on a phone.
- **Screen readers:** one line per series in line charts; arrow keys read points and heatmap days.
- Docs: Device layouts, the same design on a phone, an iPad and a desktop.

### Changed
- **Rows with values up front:** labels end where the bar starts and values start where it ends, so both sit beside the bar.
- **Touch:** small buttons and segmented options answer to a 44px tall area, chart legend keys are 44px tall, and carousel dots have more room around them.
- **Mockups** redrawn: Fintuition's Today screen on iPhone, iPad and MacBook from the same markup, with Home, Ask and All everywhere.

### Fixed
- The mockups, voice concept and wide-screen pages no longer scroll sideways on a phone or iPad.

## [0.7.0] - 2026-12-26

Build `1798274935-61a5`

Bar charts that read without tapping.

### Added
- **Values up front:** bar charts print their values when they are under 600px wide or the screen is touch-only. `values: true | false` decides it. Above each bar, as a total above a stack, or as a row per series under side-by-side bars; with too many bars, the highest and the latest are labelled and the axis stays.
- **Marks:** a bar's value can be `{ value, tone, note, partial }`: its own colour, the words for it, and a diagonal hatch for a week or month not over yet.
- **Reference lines on horizontal bars:** `lines` now crosses every row, with an optional label.
- **Screen readers:** one entry per bar, with its note, and the arrow keys read the bar you land on. Hidden amounts are masked there too.
- Type `CalmChartMark`; options `values` and `yAxis`.

### Changed
- **Existing bar charts change on phones:** values appear without any code change, and the y axis steps aside when every value is printed. Set `values: false` to keep a chart as it was. Charts 600px or wider on a computer look the same.

### Fixed
- Wide amounts such as "$12,345" no longer run past the edge of a horizontal bar chart.

## [0.6.2] - 2026-12-22

Build `1797900250-3ef2`

### Changed
- **Meter:** pieces have slightly rounded corners (5px), and the red halo follows them. The bar's ends stay pill-shaped.

## [0.6.1] - 2026-12-22

Build `1797900082-bd61`

### Changed
- **Meter:** a piece past its own `limit` is ringed in a red halo in the bar, replacing the thin red top edge from 0.6.0.

## [0.6.0] - 2026-12-22

Build `1797899834-8eaf`

### Added
- **Meter:** each piece can take its own `limit`. Its legend row then says "$40 left" (green), "$18 over" (red) or "All used" (grey) under the name, the spoken label includes it, and the piece is marked in the bar. Markup: `data-has-note` on the `<li>` and a `.calm-meter__note` with `data-left` or `data-over`.

## [0.5.0] - 2026-12-22

Build `1797899569-769f`

### Added
- **Meter:** one bar showing how a total splits into parts, like a storage bar. `.calm-meter` markup, or `Calm.meter(el, { pieces, total, format, label, legend, rest, select, hideShares })`.
  - The remainder of `total` is left empty and listed as "Left" (`rest`). Over the total, the bar is full, ringed in red, and the legend ends with "Over by".
  - Colours follow the chart palette in order, with chart-7 for a piece named "Other". A piece is never narrower than 3px.
  - With `select: true`, pieces and legend rows fire `calm:select` (`{ id, name, value, index }`).
  - Pieces grow in from the left (none with reduced motion), and changing the values slides the widths.
  - While amounts are hidden, the legend values and the meter's spoken label are masked. `hideShares: true` also draws equal pieces.
- Types `CalmMeter`, `CalmMeterOptions`, `CalmMeterPiece`; `Calm.meter` on `CalmApi`.

### Fixed
- **Privacy:** hiding amounts no longer swallows a comma that follows an amount ("$1,500, Food" stays "$•••, Food").

## [0.4.0] - 2026-12-22

Build `1797897563-8527`

Help people find things. These pieces are candidates: only Fintuition uses them so far. See [Help people find things](docs/patterns/finding-things.md).

### Added
- **Other names:** `data-calm-also="subscriptions, bills"` on a menu item. Menu search and voice match them, and the result shows which name matched.
- **Closest matches:** when menu search finds nothing, the three closest places are offered as buttons before Ask instead.
- **Not opened yet:** `data-calm-new="id"` shows a dot on the item, its section's "All…" row and the All button. Opening it fires `calm:seen` (`{ id, label }`); `Calm.seen(id)` clears it from code.
- **Docked All:** `data-dock-at="1600"` turns the All menu into an always-visible sidebar from that window width; fires `calm:dock`. Pages can use `html[data-calm-docked]` and `--calm-dock-w`.
- **Suggestions:** `.calm-suggest` shows up to three suggestions with Not now, firing `calm:suggest` and `calm:dismiss`. `Calm.suggest.render`, `.rank`, `.opened` and `.dismissed` choose and track them; CALMness stores nothing.
- **Toast route:** `Calm.toast({ route: ['All', 'Money', 'Recurring'] })` adds a line saying where an opened screen lives.
- Docs: a Patterns section, starting with Help people find things.

## [0.3.0] - 2026-12-22

Build `1797894200-37d5`

### Added
- **Board:** `.calm-board`, a tile grid that adds columns and grows its tiles and their charts as its container widens. `data-tile="small" | "large"` and `data-span="2"`.
- **Content widths:** `data-width="wide"` (2400px) or `"full"` on `.calm-content`, for dashboards. Reading pages keep 1200px.
- **Charts:** line, area, vertical bar, sparkline and scatter charts take their height from `--calm-chart-height` when `height` is unset or `'auto'`.
- **Wide screens:** type and spacing grow about 6% past 2000px and 12% past 2600px; `html[data-calm-wide="off"]` turns it off.
- A wide-screen demo.

## [0.2.0] - 2026-12-21

### Added
- **Privacy by text pattern:** every money amount and coin quantity on the page is masked ("$•••", "••• BTC"), including text added later, so a new screen needs nothing extra. `data-calm-public` opts out.
- **Hidden by default:** `<html data-calm-privacy>` starts with amounts hidden (`="shown"` starts shown), the choice is remembered, and the page stays blank until masking starts so real figures never flash.
- Browser behaviour tests in real Chrome (`npm test`) and CI for the checks and tests.
- A shared top bar across the demos and a docs index.

### Changed
- The groceries app is **Sous**: its accent (`data-app="sous"`), demos, docs and the `CalmApp` type. The previous groceries app name is no longer accepted.
- The design system's `bundle.js` is now written by the build, and `npm run check` fails if it is stale, so a published copy always has every behaviour (smart dropdowns, the All menu, privacy).
- Sample dates in demos and docs are neutral.

### Fixed
- Long labels in horizontal bar charts end with an ellipsis, keep their full name as a tooltip, and leave a 16px gap.
- The back row in an All menu level shows again.
- The chart types are back in `index.d.ts`.

## [0.1.0] - 2026-12-21

First release: one design system for iPhone, iPad, the 7" Raspberry Pi kiosk and the MacBook.

### Added
- Tokens: OKLCH colour scales for light and dark, app accents, a seven-colour chart palette, spacing, radius, shadow, motion and type, from one W3C DTCG source.
- Core components, densities for each device, and Atkinson Hyperlegible Next.
- Charts drawn in SVG with no dependencies: line, area, bar, donut, pie, sparkline, gauge, heatmap and scatter.
- Voice: "say what you see" commands built on accessible names, and a voice-first search field on touch screens.
- Navigation with Home, Ask and All, the All menu with levels and search, and smart dropdowns that can add a missing choice.
- Hiding amounts: an eye button (`.calm-privacy`) that hides anything marked `data-calm-sensitive`, with `Calm.privacy()` and the `calm:private` event.
- Toasts, an accessibility check, demos and mockups for each app.

[0.14.0]: https://github.com/ayansasmal/calmness/commit/6a0a9d4
[0.13.1]: https://github.com/ayansasmal/calmness/commit/f71da42
[0.13.0]: https://github.com/ayansasmal/calmness/commit/6167c4f
[0.12.0]: https://github.com/ayansasmal/calmness/commit/4f48c6c
[0.11.0]: https://github.com/ayansasmal/calmness/commit/24c9995
[0.10.0]: https://github.com/ayansasmal/calmness/commit/735d2b2
[0.9.0]: https://github.com/ayansasmal/calmness/commit/7ec3915
[0.8.0]: https://github.com/ayansasmal/calmness/commit/2315e04
[0.7.0]: https://github.com/ayansasmal/calmness/commit/773c40c
[0.6.2]: https://github.com/ayansasmal/calmness/commit/253acb2
[0.6.1]: https://github.com/ayansasmal/calmness/commit/254b82c
[0.6.0]: https://github.com/ayansasmal/calmness/commit/1c6bb86
[0.5.0]: https://github.com/ayansasmal/calmness/commit/4e650f3
[0.4.0]: https://github.com/ayansasmal/calmness/commit/361ef59
[0.3.0]: https://github.com/ayansasmal/calmness/commit/24a5087
[0.2.0]: https://github.com/ayansasmal/calmness/commit/ae7cbee
[0.1.0]: https://github.com/ayansasmal/calmness/commit/f4c09d6
