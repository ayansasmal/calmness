[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# ProgressBar
A labelled horizontal meter that fills from the left when it comes into view. `data-value` is 0–1. Tones: default accent, `data-tone="warning"` from about 85%, `data-tone="danger"` at or over the limit. Always show the numbers in `calm-bar__meta` too.

```html
<div class="calm-bar" data-value="0.88" data-tone="warning">
  <div class="calm-bar__meta"><span>Eating out</span><span>$352 / $400</span></div>
  <div class="calm-bar__track"><div class="calm-bar__fill"></div></div>
</div>
```
