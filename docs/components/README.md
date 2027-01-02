[CALMness](../../README.md) › [Docs](../README.md) › Components

# Components

Every CALMness component, with when to use it, its markup and its behaviour. Each one is live in the [component demo](https://ayansasmal.github.io/calmness/demo/).

## Actions

| Component | What it is |
| --- | --- |
| [Button](Button.md) | The one control for doing things: press-in feedback, five variants, three sizes, and a busy state. |
| [Link](Link.md) | Text that goes somewhere, and the link that skips past the navigation. |
| [Menu](Menu.md) | A dropdown built on the native popover attribute: opens with a soft scale-in, closes on outside click or Escape, arrow keys move between items. |

## Inputs

| Component | What it is |
| --- | --- |
| [Form](Form.md) | Fields in one column, a clear answer when something is missing, and no lost changes. |
| [TextField](TextField.md) | Label above, control, then a hint or an error: the same stack for text inputs, long text and native selects. |
| [Checkbox](Checkbox.md) | Tick one or more things, or pick exactly one with radios. |
| [Slider](Slider.md) | A value on a range where close is good enough, with the number always printed. |
| [Stepper](Stepper.md) | A small whole number with minus and plus, which can also be typed. |
| [Upload](Upload.md) | Adding files by pressing, dropping or pasting, with a list and clear limits. |
| [Switch](Switch.md) | An instant on/off setting. |
| [SegmentedControl](SegmentedControl.md) | Two to five mutually exclusive views or modes, with a thumb that glides between them (calm-dur-base, calm-ease-in-out). |
| [DatePicker](DatePicker.md) | A calendar that opens from a TextField (<input data-calm-date>), or sits inline (<div class="calm-calendar" data-inline>). |
| [SearchField](SearchField.md) | A search box with a mic, used at the top of All and inside the smart dropdown, or on its own. |
| [Combobox](Combobox.md) | Pick from a list, with search. |
| [ComboboxCreate](ComboboxCreate.md) | Pick, or add new and select it. |

## Navigation

| Component | What it is |
| --- | --- |
| [Tabs](Tabs.md) | Sections of the same object, with an accent underline that slides to the selected tab. |
| [Header](Header.md) | The sticky app bar: brand, top navigation, then actions on the right. |
| [TopNav](TopNav.md) | Horizontal links inside a Header. |
| [SideNav](SideNav.md) | The primary navigation on iPad and MacBook: sections, icon + label items, optional counts, and a collapse control that animates the width down to icons only (data-collapsed). |
| [BottomNav](BottomNav.md) | Three to five top-level destinations on iPhone and the Pi. |
| [Breadcrumb](Breadcrumb.md) | Where a deep page sits. |
| [AllMenu](AllMenu.md) | All opens every place in the app in a pointed bubble: a rounded Menu with a tip aimed at the button that opened it. |
| [PinButton](PinButton.md) | A pin beside a page's title. |
| [Suggestions](Suggestions.md) | Two or three things worth asking, shown as soft buttons under an ask or search field. |

## Candidates

| Component | What it is |
| --- | --- |
| [HeroBanner](HeroBanner.md) | The opening statement of a page: eyebrow, a large title (max 18 characters per line), one paragraph, up to two actions, and slow drifting accent discs behind (14s, paused under reduced motion). |
| [MediaCard](MediaCard.md) | A card with a 16:9 art area (21:9 on phones) and a body. |
| [Footer](Footer.md) | The end of a page: brand and one-line description, up to four link columns, then a bottom row for version, licences and status. |

## Containers

| Component | What it is |
| --- | --- |
| [Board](Board.md) | A grid of dashboard tiles that uses a wide screen well. |
| [DeviceLayouts](DeviceLayouts.md) | The same design on a phone, an iPad and a desktop. |
| [Card](Card.md) | The basic surface: surface-1, a subtle border, radius-md, padding that follows density. |
| [Accordion](Accordion.md) | Native <details>: the height animates open where the browser supports interpolate-size (Chromium, so the Pi and MacBook Chrome) and the body fades up everywhere else. |

## Data

| Component | What it is |
| --- | --- |
| [Stat](Stat.md) | A labelled number with an optional delta. |
| [ProgressRing](ProgressRing.md) | A ring that draws itself to its value when it comes into view (calm-dur-reveal). |
| [Meter](Meter.md) | One bar that shows how a total splits into parts, like the storage bar on a Mac: spending against a budget, where a month's money went, how full a disk is. |
| [ProgressBar](ProgressBar.md) | A labelled horizontal meter that fills from the left when it comes into view. |
| [ListRow](ListRow.md) | Leading icon, title + subtitle, trailing value. |
| [Table](Table.md) | Data tables with a sticky header, hover rows, tabular numbers and click-to-sort columns. |
| [ActivityFeed](ActivityFeed.md) | A timeline of recent events: a tinted icon dot, title, one line of detail and a relative time, joined by a hairline. |
| [PrivacyToggle](PrivacyToggle.md) | An eye button that hides every dollar figure on screen, for showing an app without its real numbers, someone looking over your shoulder, or a shared screen. |

## Feedback

| Component | What it is |
| --- | --- |
| [Badge](Badge.md) | One or two words of status. |
| [Avatar](Avatar.md) | Initials or a photo in a circle, tinted with the app accent. |
| [Notice](Notice.md) | A message that stays in the page until it stops being true. |
| [Toast](Toast.md) | Short messages that appear and go away on their own: confirmations, progress, warnings, and alerts that need an answer. |
| [ToastGallery](ToastGallery.md) | Every kind of toast at once, drawn in place so they can be compared. |
| [Skeleton](Skeleton.md) | Placeholder shapes with a slow shimmer (1.6s) while content loads. |
| [EmptyState](EmptyState.md) | What to show when there's nothing yet: a tinted icon, a one-line title that states the fact, a sentence on what will appear and when, and at most one action. |
| [Tooltip](Tooltip.md) | A short label for icon-only buttons, shown below the component after a 350ms hover or on keyboard focus (it flips above when there's no room at the bottom of the screen). |

## Overlays

| Component | What it is |
| --- | --- |
| [Dialog](Dialog.md) | A native modal <dialog> that fades and scales in from 96% (calm-dur-slow, calm-ease-out) over a scrim, and animates out the same way. |
| [Sheet](Sheet.md) | A <dialog class="calm-dialog calm-sheet"> that rises from the bottom (with a grab handle) on iPhone and the Pi, and slides in from the right as a full-height side panel on iPad and MacBook. |

## Motion

| Component | What it is |
| --- | --- |
| [Reveal](Reveal.md) | Add calm-reveal and the element fades up 12px the first time it enters the viewport (calm-dur-reveal, calm-ease-out). |
| [Carousel](Carousel.md) | A scroll-snap carousel: swipe on touch, arrow buttons on MacBook (hidden on touch screens), and Left/Right keys when focused. |

## Home

| Component | What it is |
| --- | --- |
| [DeviceTile](DeviceTile.md) | A toggle tile for a light, fan, blind or appliance. |
| [AmbientPanel](AmbientPanel.md) | Pip's idle screen on the 7" Pi: a very large clock whose colon breathes, the date, then an autoplaying carousel of glanceable cards (train, weather, calendar). |

## Foundations

| Component | What it is |
| --- | --- |
| [AppAccents](AppAccents.md) | Every app shares the same components and swaps one accent: set data-app on <html> (or any container) and --calm-accent-1…12 plus --calm-on-accent re-point. |
| [Patterns](Patterns.md) | A living background in the app's accent: falling money, a meadow, clouds and more, with data-glass for a card that shows it. |
| [ChartPalette](ChartPalette.md) | Seven colours for categories in charts: Fintuition's spending split, budgets by category, anything where series are named rather than ranked. |
| [Density](Density.md) | One attribute per device changes control heights, tap targets, row heights, card padding and body size together. |

## Charts

| Component | What it is |
| --- | --- |
| [LineChart](LineChart.md) | Trends over time: balance, net worth, temperature, weight. |
| [BarChart](BarChart.md) | Comparing amounts across categories or months. |
| [DonutChart](DonutChart.md) | Parts of a whole: spending split, needs/wants/savings. |
| [Sparkline](Sparkline.md) | A tiny trend with no axes, inside a Stat, a table row or a list row. |
| [Gauge](Gauge.md) | One value against a limit: budget used, battery, a target. |
| [Heatmap](Heatmap.md) | A calendar of days, Monday-first weeks: daily spending, sleep, energy use. |
| [ScatterChart](ScatterChart.md) | Two numbers per item: amount against day of month, temperature against energy. |

## Voice

| Component | What it is |
| --- | --- |
| [VoiceCommands](VoiceCommands.md) | Say what you see. |
| [TalkButton](TalkButton.md) | One button, two ways of talking: hold it, speak and let go to send one command, or keep it always listening and turn it off with one tap. |
