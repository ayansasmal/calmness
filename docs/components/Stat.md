[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Stat
A labelled number with an optional delta. Values use the `calm-numeral` style with tabular figures.

```html
<div class="calm-stat">
  <span class="calm-stat__label">Spent this month</span>
  <span class="calm-stat__value">$2,140</span>
  <span class="calm-stat__delta" data-dir="down" data-good="down"><i data-icon="arrow-down"></i>−8.2% on November</span>
</div>
```

- `data-calm-count="2140.35"` rolls the number up from zero once, when it scrolls into view (900ms, ease-out). Add `data-prefix`, `data-suffix`, `data-decimals`.
- Delta: `data-dir="up" | "down" | "flat"`. Up uses `calm-gain`, down `calm-loss`, and **always** carries an arrow icon and a + or − sign, so it reads without colour.
- **Which way is good news?** By default up is good. For spending, add `data-good="down"`: the arrow still points down, and the colour turns to gain. Use `data-good="none"` when neither is, such as temperature.
- **Sizes:** `data-size="lg"` for the one number the screen is about, `data-size="sm"` inside busy cards.
