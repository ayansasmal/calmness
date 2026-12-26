[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Heatmap
A calendar of days, Monday-first weeks: daily spending, sleep, energy use. Five levels from the accent.

```js
Calm.chart('#days', { type: 'heatmap', data: { labels: ['2026-08-03', …], values: [42, 0, 18, …] }, options: { format: 'currency', valueLabel: 'Spent' } });
```

- `null` means no data (sunken cell); `0` is the lightest filled level.
- `max` fixes the top of the scale (otherwise the largest value); `color` changes the hue; `cell` caps the cell size (18px).
- **On a phone** it shows the latest weeks that fit, in cells about 20px or larger, and adds a line saying what the colours show: "Last 12 weeks · most on Saturdays, $84 on average · highest $150 on 12 Dec". `summary: true`, `false` or your own words decides the line.
- Hover, drag or the arrow keys show the day and value; screen readers hear it.
