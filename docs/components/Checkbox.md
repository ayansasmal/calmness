[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Checkbox
Tick one or more things in a form or a list; the radio version picks exactly one. Native inputs, drawn in the accent, and the whole row is the target.

```html
<fieldset class="calm-checks"><legend>Shopping list</legend>
  <label class="calm-check" data-done><input type="checkbox" checked>Milk</label>
  <label class="calm-check" data-done><input type="checkbox">Brown rice</label>
</fieldset>

<fieldset class="calm-checks"><legend>Remind me</legend>
  <label class="calm-check"><input type="radio" name="remind" checked>On the day</label>
  <label class="calm-check"><input type="radio" name="remind">The day before</label>
</fieldset>
```

- **Checkbox, switch or radio?** A switch acts at once. A checkbox waits for a button, or ticks an item off. Radios are for two to six choices you want to see together; more than that, use a [Combobox](Combobox.md).
- `data-done` strikes the text through when ticked, for lists such as groceries.
- "Some of these": set `indeterminate` on the input from script and it shows a dash.
- Put a group in `calm-checks` with a `<legend>` that asks the question.
- Events are the browser's own `change`. Voice works by name: "milk" ticks Milk.
