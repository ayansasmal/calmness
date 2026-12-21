[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# BarChart
Comparing amounts across categories or months. Bars always start at zero.

```js
Calm.chart('#spend', { type: 'bar', data: { labels: months, series: [{ name: 'Groceries', values: [...] }, …] }, options: { format: 'currency', stacked: true } });
```

- **Grouped** by default; **stacked: true** stacks the series and adds a Total row to the tooltip. `chart.update(null, { stacked: false })` morphs between the two.
- **Combo**: give one series `type: 'line'` (Budget) to draw it over the bars. Use `dashed: true` and a `warning` colour for targets.
- **horizontal: true** draws a ranked list (top merchants), with the value at the end of each bar. Height follows the number of rows (`barSize`, default 30px).
- Negative values hang below the zero line with their rounded end at the bottom.
- One series uses the app accent; several use `calm-chart-1…7` in order. Set `color` per series to override (`accent`, `gain`, `loss`, `warning`, `chart-3`).
