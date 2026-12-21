[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# TextField
Label above, control, then a hint or an error: the same stack for text inputs and native selects.

- Always show a visible label (`calm-field__label`); placeholders are examples, not labels.
- Prefix or suffix with `calm-field__affix` (currency, search icon, select chevron).
- Errors: set `data-invalid` on `.calm-field` and add `calm-field__error`; it fades up into place. Say what to do, not what went wrong: "February only has 28 days in 2027."
- Money inputs: `inputmode="decimal"` and `class="calm-num"` for tabular figures.

Focus shows an accent border plus a soft 3px accent-4 halo.
