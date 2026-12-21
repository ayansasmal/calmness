[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Board
A grid of dashboard tiles that uses a wide screen well. As the space widens it adds columns **and** grows the tiles, so a big screen shows more at once without turning each tile into a stamp: about 3 across at 1100px, 4 in half an ultrawide, 5 at 2400px and 6 across a full ultrawide.

- **Measured on its container, not the screen.** A window beside other apps lays out like a MacBook; the same page full screen spreads out.
- **Charts grow with the tiles.** A chart in a tile that's given no height takes the board's chart height: a sparkline is about 50px on a MacBook and 100px on an ultrawide. Pass `height` to fix it.
- **Width of the page:** put the board in `<main class="calm-content" data-width="full">` (a dashboard you keep open full screen) or `data-width="wide"` (up to 2400px). Plain `.calm-content` stays 1200px, the right width for reading.
- **Type grows a little on big screens:** past 2000px of window width, text and spacing are about 6% larger, and about 12% past 2600px; controls keep their size. `<html data-calm-wide="off">` turns it off.
- **Options:** `data-tile="small"` or `"large"` for smaller or larger tiles; `data-span="2"` on a tile for double width (single on narrow screens).
- **Don't** use it for forms or reading. Long lines and wide forms are harder, not easier.

```html
<main class="calm-content" data-width="full">
  <div class="calm-board">
    <a class="calm-card" href="/insight/safe">… <div data-calm-chart="sparkline">…</div></a>
    …
  </div>
</main>
```
