[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# TextField
Label above, control, then a hint or an error: the same stack for text inputs, long text and native selects.

```html
<label class="calm-field">
  <span class="calm-field__label">Amount</span>
  <span class="calm-field__control"><span class="calm-field__affix">$</span><input class="calm-num" inputmode="decimal" placeholder="0.00"></span>
  <span class="calm-field__hint">Rounded to the cent.</span>
</label>

<label class="calm-field" data-invalid>
  <span class="calm-field__label">Due date</span>
  <span class="calm-field__control"><input value="31/02/2027"></span>
  <span class="calm-field__error">February only has 28 days in 2027.</span>
</label>

<label class="calm-field">
  <span class="calm-field__label">Note</span>
  <span class="calm-field__control"><textarea placeholder="What was this for?"></textarea></span>
</label>
```

- Always show a visible label (`calm-field__label`); placeholders are examples, not labels.
- Prefix or suffix with `calm-field__affix` (currency, search icon, select chevron).
- Errors: set `data-invalid` on `.calm-field` and add `calm-field__error`; it fades up into place. The script links the hint and the error to the field and marks it invalid, so a screen reader says both. Say what to do, not what went wrong: "February only has 28 days in 2027."
- Money inputs: `inputmode="decimal"` and `class="calm-num"` for tabular figures.

- **Passwords:** `type="password"` gets a show/hide button by itself. It hides again on submit. Set `autocomplete` (`current-password` or `new-password`) so password managers can help, and never block pasting. `data-no-reveal` leaves the button out.
- **Time:** use `type="time"` or `type="datetime-local"`. The device's own picker is the one people know. For days, use the [DatePicker](DatePicker.md).
- Long text: a `<textarea>` in the same control. It grows with its text and can be dragged taller.
- Not editable right now: put `disabled` on the input, and say why in the hint.

Focus shows an accent border plus a soft 3px accent-4 halo. Resting, focused and wrong borders are all at least 3:1.
