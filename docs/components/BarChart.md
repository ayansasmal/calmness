[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# BarChart
Comparing amounts across categories or months. Bars always start at zero.

```js
Calm.chart('#spend', { type: 'bar', data: { labels: months, series: [{ name: 'Groceries', values: [...] }, …] }, options: { format: 'currency', stacked: true } });
```

- **Grouped** by default; **stacked: true** stacks the series and adds a Total row to the tooltip. `chart.update(null, { stacked: false })` morphs between the two.
- **Combo**: give one series `type: 'line'` (Budget) to draw it over the bars. Use `dashed: true` and a `warning` colour for targets.
- **Values up front:** nothing important needs a tap. When a chart is under 600px wide, or the screen is touch-only, the values are printed by themselves; `values: true` or `false` decides it. Exact amounts are used where they fit, "$12.3K" where they don't.
  - One bar per label: the value sits above it (a total above a stack), and the y axis steps aside (`yAxis: true` keeps it).
  - Bars side by side: a row of values per series under the labels.
  - Too many bars for either: the highest and the latest are labelled and the axis stays. For more, use fewer bars or `horizontal: true`.
- **Marks:** a value can carry its own: `{ value: 402, tone: 'warning', note: 'over average' }`, or `{ value: 96, partial: true }` for a week or month that isn't over (diagonal hatch, read as "not finished"). Always give a tone its note: colour is never the only signal.
- **Reference lines:** `lines: [{ value: 374, label: 'Avg $374' }]` crosses every bar, in both directions. Leave `label` out for a plain line.
- **Screen readers** get one entry per bar ("21–27 Dec, $402, over average"), and the arrow keys read the bar you land on. Hidden amounts are masked in the bars, the entries and the tooltip.
- **horizontal: true** draws a ranked list (top merchants) or weeks, with the value after each bar. When values are up front, both columns hug the bars: labels line up where the bar starts, values where it ends. Height follows the number of rows (`barSize`, default 30px).
- Negative values hang below the zero line with their rounded end at the bottom.
- One series uses the app accent; several use `calm-chart-1…7` in order. Set `color` per series to override (`accent`, `gain`, `loss`, `warning`, `chart-3`).
