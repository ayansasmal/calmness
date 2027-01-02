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

**Cards people can move and size** (`data-sizes`)

```html
<button data-board-reset="#home" hidden>Reset</button> <button data-board-arrange="#home">Arrange</button>
<div class="calm-board" data-sizes id="home">
  <a class="calm-card" data-card="flow" data-size="2x2" data-max="3x3" data-kinds="Bars, Lines" href="/insight/flow">
    <span class="calm-card__head"><span class="calm-card__title">Money in and out</span><i data-icon="chevron-right"></i></span>
    <span class="calm-board__figure"><b>$1,510</b><span>more in than out this month</span></span>
    <div class="calm-board__chart" data-when="small"><div data-calm-chart="sparkline">…</div></div>
    <div class="calm-board__chart" data-when="Bars"><div data-calm-chart="bar">…</div></div>
    <div class="calm-board__chart" data-when="Lines"><div data-calm-chart="line">…</div></div>
  </a>
</div>
```

| On a card | What it does |
| --- | --- |
| `data-card="flow"` | Its id. Required |
| `data-size="2x2"` | Columns x rows, 1 to 3 each |
| `data-max`, `data-min` | The sizes worth offering. Two lines of text have no use for 3 x 3 |
| `data-kinds="Bars, Lines"`, `data-kind` | Charts to choose between, and the one chosen |
| `data-when` on a part | `small` (1 x 1 only), `big`, or the name of a kind |
| `data-label` | Its name in "Move …" and "Size of …". Default: its title |

- **Columns:** 2 on a phone, 4 from 640px, 6 from 1300px, 8 from 1700px and never more: past that the cards grow. Put the board in `.calm-content`, or anything with a `container`, because that's what it measures.
- **On a phone** sizes give way to one order: 1 x 1 cards in pairs, the rest full width.
- **Charts fill the card.** When room is short the legend goes first, then rows of a ranking ("+3 more"). `options.keep: 'last'` keeps the latest rows instead of the first. Anywhere else, ask for it with `height: 'fill'`.
- **Arranging is a mode.** CALMness changes Arrange to Done and shows Reset while it's on. If your button says something else, change it yourself on `calm:arrange` (`{ on }`). Meanwhile, cards don't open.
- **Keep the layout in your app.** `calm:layout` carries `{ layout, id, change }` after every change, Undo included; `layout` is `[{ id, w, h, kind }]` in order. Give it back with `Calm.board(el, { layout })`. CALMness stores nothing. A card that isn't on the page keeps its place for when it returns.
- **The hint** ("Drag a card to move it…") goes at the first change. Pass `hint: false` once a person has arranged before.

**In React:** inside `data-calm-managed`, call `Calm.board(ref.current, { layout })` once in an effect and return `destroy`. Save `calm:layout` in state and draw the cards in that order, with `key={id}` and `data-size`. CALMness moves the real elements first, so React finds them already in place. To draw a different chart per size, use `calm:card` (`{ id, w, h, kind }`, on the card) or your own state instead of `data-when`. Types: `CalmBoard`, `CalmBoardCard`, `CalmBoardEvents`.
