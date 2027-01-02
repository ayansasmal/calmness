[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Patterns
A living background behind the page, drawn in the app's accent. Off by default. Any app can use any pattern, in light and dark.

```html
<html data-app="fintuition" data-pattern="money">
```

| `data-pattern` | What you see | Good for |
|---|---|---|
| `money` | line-art coins that flip and notes that flutter on their way down | Fintuition |
| `meadow` | herbs, wheat and dandelions bending as gusts cross them, seeds on the wind | Sous |
| `clouds` | soft clouds at three distances | any app with few cards on a page |
| `ridges` | misty ranges, the near ones passing faster | pages with text on them; the quietest |
| `waves` | loose flowing lines | any screen; even all over |
| `ribbon` | two sheets of fine lines sliding past each other | pages with few cards; the most striking |
| `contours` | a map you drift across | dashboards |
| `startrails` | a long exposure of the night sky, turning | dark screens |
| `seigaiha` | traditional Japanese wave scales, with light passing through | small areas |
| `dots` | a grid of dots, with light passing through | quiet texture |
| `wash` | the soft glow alone | anywhere |

Pip has none: its screen is read from across a room, and always on.

**From script:** `Calm.setPattern('meadow')`, and `Calm.setPattern(null)` to remove it. `Calm.patterns` is the list with labels, for a settings screen. The choice isn't remembered: save it in the app and set it again on load.

**Where it goes.** On `<html>` or `<body>` it stays still while the page scrolls. On any other element it fills that element. A container that paints its own background hides it. The script draws it as one hidden `.calm-backdrop`, last in the element.

**Motion.** Everything moves one way for ever. Layers slide by exactly one tile and begin again unseen, the sky turns, and money falls from above the top to below the bottom. Nearer things are bigger and pass faster. The details follow the real thing:
- **Coins** are heavy: an even fall, turning end over end, with a rim when side on. **Notes** are light: about half the speed, swinging out, tipping up, almost stopping, and sliding back.
- **Plants** are rooted. The bend grows towards the tip and the tip follows the root. A gust comes from the left and reaches each plant a moment after the last; then they pass upright, come back and settle.

**Speed and off.** `Calm.setPatternSpeed(2)` (1 is normal) and `Calm.setPatternMotion(false)`, or `data-pattern-motion="off"`, which stops everything where it is. Always give people that switch in settings, because anything that moves for more than five seconds needs a way to stop it (WCAG 2.2.2). Reduce Motion always stops it. Only `transform` moves, so nothing is redrawn while it plays.

**Glass.** With a pattern on, `data-glass` makes a surface see-through: a `.calm-card`, the docked `.calm-menu`, or `.calm-sidenav`. Keep it to a summary card and the menu. A small trend line in that card is fine. Tables, forms, detailed charts and lists of money stay solid, and never put glass on glass. Without a pattern it does nothing.

**Text.** Cards turn to the raised surface with a clearer edge. `calm-ink-muted` on the page steps up, so it holds 4.5:1 even where a line crosses it. Keep `calm-ink-faint` and small coloured text (links, gains, warnings) on cards.

**What people ask for.** With Reduce Transparency, glass and the top and bottom bars turn solid. With Increase Contrast, the pattern goes too and borders darken.

## Tokens

| Token | What it is |
|---|---|
| `--calm-pattern-<name>-1`, `-2`… | the shapes, each an SVG used as a mask |
| `--calm-pattern-<name>-strength` | how visible it is, set per theme |
| `--calm-pattern-pace` | how slowly it moves: 2 is half the speed |
| `--calm-glass-fill` | how solid glass is, set per theme |
| `--calm-glass-line` | how much accent is in its border |

To make one quieter in an app: `:root { --calm-pattern-money-strength: 0.5; }`. The shapes are drawn by `scripts/patterns.mjs`. In TypeScript: `pattern.money.layers` and `glass.fill` from `@calmness/tokens`.
