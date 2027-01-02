[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# ChartPalette
Seven colours for categories in charts: Fintuition's spending split, budgets by category, anything where series are named rather than ranked.

```html
<span class="calm-meter__dot" style="--_c: var(--calm-chart-1)"></span> Groceries
<span class="calm-meter__dot" style="--_c: var(--calm-chart-2)"></span> Transport
```

| Token | Light | Dark | Name |
|---|---|---|---|
| `calm-chart-1` | #6593cc | #a4ceff | blue |
| `calm-chart-2` | #008089 | #009a99 | teal |
| `calm-chart-3` | #00a38a | #00d1b0 | mint |
| `calm-chart-4` | #7858db | #9b61ea | violet |
| `calm-chart-5` | #6f22aa | #cc84ff | purple |
| `calm-chart-6` | #b00262 | #d84c7d | magenta |
| `calm-chart-7` | #4b5361 | #b0baca | slate, for "Other" |

**Checked, in both themes:** every pair stays distinct (CIEDE2000 ≥ 10.8) under protanopia, deuteranopia and tritanopia simulation; every colour is at least 3:1 against `calm-surface-1`; none sits near the warning amber or the gain/loss colours, so a category never reads as good or bad.

**Rules.** Use the colours in order, and keep a category's colour stable across screens. More than seven categories: group the smallest into "Other" (chart-7). Colour is never the only signal: label every series and pair it with its category icon (`shopping-cart`, `utensils`, `car`, `zap`, `repeat`, `gift`…). Text on a chart colour: white in light mode, `#111113` in dark mode.
