[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Heatmap
A calendar of days, Monday-first weeks: daily spending, sleep, energy use. Five levels from the accent.

```js
Calm.chart('#days', { type: 'heatmap', data: { labels: ['2026-08-03', …], values: [42, 0, 18, …] }, options: { format: 'currency', valueLabel: 'Spent' } });
```

- `null` means no data (sunken cell); `0` is the lightest filled level.
- `max` fixes the top of the scale (otherwise the largest value); `color` changes the hue; `cell` caps the cell size (18px).
- Hover or arrow keys show the day and value.
