[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# DonutChart
Parts of a whole: spending split, needs/wants/savings. `type: 'donut'` shows the total in the middle; `type: 'pie'` has no hole.

```js
Calm.chart('#split', { type: 'donut', data: { labels: ['Groceries', 'Eating out', …], values: [620, 310, …] }, options: { format: 'currency', centerLabel: 'December' } });
```

- Seven slices at most: group the rest into "Other" so colours stay distinguishable (`calm-chart-7` is slate for Other).
- The legend lists each value and its share; tap a key to leave that slice out and the total updates. Hover a slice to show its value in the centre.
- Options: `centerLabel`, `centerValue`, `size` (default 220px), `thickness` (0–1), `legend: false`, `legendValues: false`, `colors: ['chart-2', …]`.
- Side by side with its legend when there is room, stacked on phones.
