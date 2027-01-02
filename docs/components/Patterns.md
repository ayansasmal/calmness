[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Patterns
A soft glow and a pattern behind the page, painted in the app's accent. Off by default. Any app can use any pattern, in light and dark.

```html
<html data-app="fintuition" data-pattern="ridges">
```

| `data-pattern` | Looks like | Good for |
|---|---|---|
| `wash` | the soft glow alone | anywhere |
| `contours` | map lines around one point | drawing the eye to one card |
| `waves` | loose flowing lines | any screen; even all over |
| `ribbon` | fine lines that bunch and fan out | pages with few cards |
| `ridges` | layered mountain silhouettes, no lines | pages with text on them; the quietest |
| `seigaiha` | traditional Japanese wave scales | small areas; the busiest |
| `startrails` | a long exposure of the night sky | dark screens |
| `dots` | dots that swell and fade | quiet texture |

**From script:** `Calm.setPattern('waves')`, and `Calm.setPattern(null)` to remove it. `Calm.patterns` is the list with labels, for a settings screen. The choice isn't remembered: save it in the app and set it again on load.

**Where it goes.** On `<html>` or `<body>` it stays still while the page scrolls. On any other element it fills that element. A container that paints its own background hides it.

**Glass.** With a pattern on, `data-glass` makes a surface see-through: a `.calm-card`, the docked `.calm-menu`, or `.calm-sidenav`. Keep it to a summary card and the menu. A small trend line in that card is fine. Tables, forms, detailed charts and lists of money stay solid, and never put glass on glass. Without a pattern it does nothing.

**Text.** Cards turn to the raised surface with a clearer edge. `calm-ink-muted` on the page steps up, so it holds 4.5:1 even where a line crosses it. Keep `calm-ink-faint` and small coloured text (links, gains, warnings) on cards.

**What people ask for.** With Reduce Transparency, glass and the top and bottom bars turn solid. With Increase Contrast, the pattern goes too and borders darken. Reduce Motion stops the drift.

**Motion.** Patterns drift slowly: waves, seigaiha and dots slide sideways without a visible seam, contours and star trails turn a few degrees and back, ribbon and ridges sway, and the glow breathes. Change the speed with `Calm.setPatternSpeed(2)` (1 is normal). Turn it off with `Calm.setPatternMotion(false)` or `data-pattern-motion="off"`. Always give people that switch in settings, because anything that moves for more than five seconds needs a way to stop it (WCAG 2.2.2). Only `transform` and `opacity` move. An element other than `<html>` or `<body>` clips its overflow while its pattern drifts.

## Tokens

| Token | What it is |
|---|---|
| `--calm-pattern-<name>` | the shape, an SVG used as a mask |
| `--calm-pattern-<name>-size` | how it is laid out (`mask-size`) |
| `--calm-pattern-<name>-strength` | opacity, set per theme |
| `--calm-pattern-pace` | how slowly it drifts: 2 is half the speed |
| `--calm-glass-fill` | how solid glass is, set per theme |
| `--calm-glass-line` | how much accent is in its border |

To make one quieter in an app: `:root { --calm-pattern-waves-strength: 0.3; }`. The shapes are drawn by `scripts/patterns.mjs`. In TypeScript: `pattern.waves.image` and `glass.fill` from `@calmness/tokens`.
