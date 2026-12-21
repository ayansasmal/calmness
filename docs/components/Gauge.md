[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Gauge
One value against a limit: budget used, battery, a target. A half ring that changes colour through `bands`.

```js
Calm.chart('#budget', { type: 'gauge', options: { value: 71, max: 100, format: 'percent', centerLabel: '12 days left',
  bands: [{ to: 75, tone: 'gain' }, { to: 90, tone: 'warning' }, { tone: 'danger' }] } });
```

- Use a gauge only when the limit matters; for plain progress use ProgressRing or ProgressBar.
- `min`, `max`, `value`, `format`, `centerLabel`, `centerValue`, `tone` (without bands).
