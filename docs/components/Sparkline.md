[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Sparkline
A tiny trend with no axes, inside a Stat, a table row or a list row. The last point gets a dot.

```html
<div data-calm-chart="sparkline"><script type="application/json">{"values": [30, 42, 38, 55], "options": {"color": "loss"}}</script></div>
```

- Colour by meaning: `gain`, `loss`, or leave it for the accent. Height 36px by default (`data-height`).
- Inside `.calm-table` it is 96px wide and sits inline.
- No tooltip: a sparkline sits next to its number, which is the precise value.
