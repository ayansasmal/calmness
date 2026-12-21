[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# AllMenu
**All** opens every place in the app in a pointed bubble: a rounded Menu with a tip aimed at the button that opened it. It's the third of the three inputs (Home, mic or ask bar, All), so there's no tab bar. On a wide window the same menu stays open as a sidebar (see Docked).

**Contents**
- **Order:** pins first (pin icon; ⌘1–9 on Mac), then the app's places, recent views, Settings last. Don't repeat Home: it has its own button.
- **Sections:** a `calm-menu__sep` with text (`Money`) shows a small section name under a thin line; an empty one is a plain line.
- **Three per section:** `data-section-max="3"` on the menu shows the first three of each section, then a row like "All 9 categories ›" (word it with `data-more` on the separator). It only collapses when at least two would be hidden. `data-max="0"` on a separator never collapses it (pins).
- **Second level:** that row slides the whole section into the same bubble, with a "‹ Categories" row to go back. Two levels at most; no flyouts, because drill-down works better on touch.

**Search** (`data-search="Find a place"`)
- A search box with a mic sits at the top and finds any place across both levels: a flat list ranked by how well it matches, with matched letters bold and each result showing its section ("Groceries · Categories").
- **Phone and touch screens default to voice:** tapping the box listens, your words fill it live, and the list narrows as you speak. One clear answer opens after a 1.5-second pause with Cancel. The keyboard button switches to typing, and if speech isn't available or fails, it says so and offers Type instead, keeping what it heard.
- **iPad with a keyboard and Mac default to typing:** the box has focus when the bubble opens, so you just type. Enter opens the best match.
- Nothing matches: "No place called 'x'" with **Ask instead**, which fires `calm:ask` with the text for your ask bar.

**Other names** (`data-calm-also="subscriptions, bills, renewals"`)
- Search and voice also match an item's other names, so people find Recurring by saying "subscriptions". The result shows which name matched, faintly ("Recurring · subscriptions"), which teaches the real name. The label still wins a tie.
- Nothing matches at all: the three **closest** places (by spelling, across names and other names) are offered as buttons above **Ask instead**, so a typo or a near miss still gets somewhere.

**Not opened yet** (`data-calm-new="plan"`)
- A small accent dot follows the name. The All button and a section's "All…" row get a dot too when something new is inside, so it shows without opening anything. Screen readers hear "Not opened yet".
- Opening it clears the dot and fires `calm:seen` (`{ id, label }`). When a place is reached another way (Ask, a link), call `Calm.seen('plan')`. CALMness stores nothing: the app remembers what each device has opened and sets the attribute.
- Keep it rare: dots are for places people haven't found, not for updates.

**Docked** (`data-dock-at="1600"`)
- From that window width up, the menu is an always-visible sidebar on the left: same sections, levels and search, `role="navigation"`, the All button hidden, and the page moved over by `--calm-dock-w` (272px, a little more on very wide screens). Narrower, it's the bubble again. Hidden navigation is much harder to find on a desktop, and a wide screen has the room.
- Fires `calm:dock` (`{ docked }`). Fixed bars of your own can use `html[data-calm-docked]` and `--calm-dock-w`.

**Keys:** arrows move, → opens a level, ← or Backspace in an empty search goes back, typing a letter jumps to search, Escape or a tap outside closes. One menu can serve several All buttons (`popovertarget="all"`); it anchors to whichever was pressed, and follows it on scroll.

```html
<button class="vx-tab" popovertarget="all"><i data-icon="layers"></i>All</button>
<div class="calm-menu" data-pointed data-search="Find a place" data-section-max="3" data-dock-at="1600" popover id="all" role="menu" aria-label="All places">
  <div class="calm-menu__sep" data-max="0">Pinned</div>
  <a class="calm-menu__item" role="menuitem" href="/weekend-eating"><i data-icon="utensils"></i>Weekend eating<i data-icon="pin" class="calm-menu__pin"></i></a>
  <div class="calm-menu__sep" data-more="All 9 categories">Categories</div>
  <a class="calm-menu__item" role="menuitem" href="/c/groceries"><i data-icon="shopping-cart"></i>Groceries</a>
  <a class="calm-menu__item" role="menuitem" href="/recurring" data-calm-also="subscriptions, bills"><i data-icon="repeat"></i>Recurring</a>
  <a class="calm-menu__item" role="menuitem" href="/plan" data-calm-new="plan"><i data-icon="calendar"></i>Plan</a>
  …
  <div class="calm-menu__sep"></div>
  <a class="calm-menu__item" role="menuitem" href="/settings"><i data-icon="settings"></i>Settings</a>
</div>
```
