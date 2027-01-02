[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Switch
An instant on/off setting. The knob springs across (`calm-ease-spring`) and stretches while pressed.

```html
<label class="calm-switch">
  <button class="calm-switch__track" aria-checked="true" aria-label="Round-up savings"></button>Round-up savings
</label>
```

Use for settings that apply immediately (alerts, round-ups). If the change needs a Save button, use a [Checkbox](Checkbox.md) in a form instead. The label sits to the right and says what is on: "Unusual spend alerts", not "Enable alerts?".

Off is an outlined track with a grey knob, on is filled, so the two differ in shape as well as colour. Put `disabled` on the button when it can't be changed.

Listen for `calm:change` → `{ checked }`.
