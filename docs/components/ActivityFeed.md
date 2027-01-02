[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# ActivityFeed
A timeline of recent events: a tinted icon dot, title, one line of detail and a relative time, joined by a hairline. Tones: default, `accent`, `success`, `warning`.

```html
<ol class="calm-activity">
  <li class="calm-activity__item" data-tone="warning">
    <span class="calm-activity__dot"><i data-icon="triangle-alert"></i></span>
    <div><div class="calm-activity__title">Eating out is at 88%</div><div class="calm-activity__body">$48 left for 12 days</div></div>
    <span class="calm-activity__time">1 h</span>
  </li>
</ol>
```

New items added at the top with `data-new` fade up and their dot sends out a single soft ping. Keep five to eight items, then link to the full history.
