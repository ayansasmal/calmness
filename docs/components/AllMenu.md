[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# AllMenu
**All** opens every place in the app in a pointed bubble: a rounded Menu with a tip aimed at the button that opened it. It's the third of the three inputs (Home, mic or ask bar, All), so there's no sidebar or tab bar.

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

**Keys:** arrows move, → opens a level, ← or Backspace in an empty search goes back, typing a letter jumps to search, Escape or a tap outside closes. One menu can serve several All buttons (`popovertarget="all"`); it anchors to whichever was pressed, and follows it on scroll.

```html
<button class="vx-tab" popovertarget="all"><i data-icon="layers"></i>All</button>
<div class="calm-menu" data-pointed data-search="Find a place" data-section-max="3" popover id="all" role="menu" aria-label="All places">
  <div class="calm-menu__sep" data-max="0">Pinned</div>
  <a class="calm-menu__item" role="menuitem" href="/weekend-eating"><i data-icon="utensils"></i>Weekend eating<i data-icon="pin" class="calm-menu__pin"></i></a>
  <div class="calm-menu__sep" data-more="All 9 categories">Categories</div>
  <a class="calm-menu__item" role="menuitem" href="/c/groceries"><i data-icon="shopping-cart"></i>Groceries</a>
  …
  <div class="calm-menu__sep"></div>
  <a class="calm-menu__item" role="menuitem" href="/settings"><i data-icon="settings"></i>Settings</a>
</div>
```
