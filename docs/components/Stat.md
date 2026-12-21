[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Stat
A labelled number with an optional delta. Values use the `calm-numeral` style with tabular figures.

- `data-calm-count="2140.35"` rolls the number up from zero once, when it scrolls into view (900ms, ease-out). Add `data-prefix`, `data-suffix`, `data-decimals`.
- Delta: `data-dir="up" | "down" | "flat"`. Up uses `calm-gain`, down `calm-loss`, and **always** carries an arrow icon and a + or − sign, so it reads without colour.
- For spending, "down" is good news: still use `data-dir="down"` (the direction is the fact), and let the words say whether it's good.
