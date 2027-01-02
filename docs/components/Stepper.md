[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Stepper
A small whole number people nudge up and down: eggs, people for dinner, days' notice. Minus and plus, with a number between them that can be typed.

```html
<div class="calm-field">
  <span class="calm-field__label">Eggs</span>
  <div class="calm-stepper"><input type="number" aria-label="Eggs" min="0" max="24" value="12"></div>
</div>
```

- The script adds the buttons and names them after the input, so "more eggs" and "less eggs" work by voice.
- `min`, `max` and `step` are respected: a button switches off at its end, and a typed number is brought back into range.
- For more than about 20 steps, use a TextField. For a rough value, a [Slider](Slider.md).
- `calm:change` → `{ value }`, plus the input's own `input` events.
