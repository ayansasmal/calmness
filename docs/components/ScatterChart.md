[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# ScatterChart
Two numbers per item: amount against day of month, temperature against energy. Points come as `{x, y, label}`.

```js
Calm.chart('#txns', { type: 'scatter', data: { series: [{ name: 'Purchases', points: [{ x: 3, y: 84.12, label: 'Woolworths' }, …] }] },
  options: { format: 'currency', xLabel: 'Day', yLabel: 'Amount' } });
```

- The nearest point within 24px gets the tooltip. `r` on a point sets its size (a bubble chart).
- Several series get chart colours and a legend.
