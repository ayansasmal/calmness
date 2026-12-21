[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Menu
A dropdown built on the native `popover` attribute: opens with a soft scale-in, closes on outside click or Escape, arrow keys move between items.

Use for sort orders, overflow actions and profile menus. Single-choice items use `role="menuitemradio"` and show a tick. Destructive items take `data-danger` and go last, after a `calm-menu__sep`. Keep to 7 items or fewer; past that use a Select or a Sheet.

For navigation (the All button), use the pointed bubble variant: see AllMenu. A `calm-menu__sep` with text becomes a small section name.

Listen for `calm:select` on the menu to get `{ value }`. Add `data-keep-open` to an item that should not close the menu.

```html
<button class="calm-btn" popovertarget="sort">Sort by <i data-icon="chevron-down"></i></button>
<div class="calm-menu" popover id="sort" role="menu">
  <button class="calm-menu__item" role="menuitemradio" aria-checked="true">Newest first</button>
</div>
```
