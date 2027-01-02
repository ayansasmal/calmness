[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Slider
A value on a range where close is good enough: brightness, volume, a rough budget. A native range input with its value printed beside the label.

```html
<div class="calm-slider" data-suffix="%">
  <div class="calm-slider__head"><label for="dimmer">Living room brightness</label><span class="calm-slider__value" aria-hidden="true"></span></div>
  <input id="dimmer" type="range" min="0" max="100" step="5" value="80">
</div>
```

- The value is always visible. `data-prefix` and `data-suffix` add the unit, and a screen reader hears it with the unit too.
- Exact amounts belong in a [Stepper](Stepper.md) or a [TextField](TextField.md).
- `input` fires while dragging; `calm:change` → `{ value }` fires once at the end. Use the second to talk to a device.
- After setting the value from script, fire `calm:sync` on the input so the bar and the number follow.
