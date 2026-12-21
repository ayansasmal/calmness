[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# LineChart
Trends over time: balance, net worth, temperature, weight. `type: 'line'` draws lines; `type: 'area'` adds a soft fill and starts the axis at zero.

```js
Calm.chart('#balance', {
  type: 'area',
  data: { labels: ['2026-12-01', …], series: [{ name: 'Balance', values: [...], forecastFrom: 18 }] },
  options: { format: 'currency', marks: [{ at: 18, label: 'Today' }], lines: [{ value: 3000, label: 'Safety buffer', tone: 'warning' }] }
});
```

Or with no script:

```html
<div data-calm-chart="line" data-format="unit:°">
  <script type="application/json">{"labels": ["06:00", "09:00"], "series": [{"name": "Living", "values": [19, 21]}]}</script>
</div>
```

- **Labels** can be categories or ISO dates (`2026-12-19`, `2026-12`, `2026-12-19T08:00`). Dates are formatted for you, with the year added where it changes.
- **forecastFrom: i** draws the series dashed after index `i`. **dashed: true** dashes the whole series. **marks** are vertical lines (Today); **lines** are horizontal targets; **bands** shade a range (`{from: 21, to: 24, tone: 'gain'}`).
- **curve**: `smooth` (default, never overshoots the data), `linear` or `step`. Missing values (`null`) leave a gap.
- **stacked: true** on an area chart stacks the series (energy by source).
- More than about 1.5 points per pixel are thinned (largest-triangle-three-buckets) so long series stay fast on the Pi.
- **Interaction**: hover or drag for a crosshair and tooltip; tap a legend key to hide a series; focus the chart and use the arrow keys. Clicking emits `calm:select` with the index and values.
- **Live**: `chart.push(label, [values], max)` appends a point and keeps the last `max`. `chart.update(data, options)` morphs to new data.
