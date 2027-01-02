[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# DatePicker
A calendar that opens from a TextField (`<input data-calm-date>`), or sits inline (`<div class="calm-calendar" data-inline>`). Weeks start on Monday (Australia); today is marked with a dot; the selected day fills with the accent and pops in with a small spring. Changing month slides the grid 16px in the direction of travel.

```html
<label class="calm-field">
  <span class="calm-field__label">Bill due</span>
  <span class="calm-field__control"><span class="calm-field__affix"><i data-icon="calendar"></i></span><input data-calm-date data-value="2026-12-24" placeholder="Pick a date"></span>
</label>
```

- **Single date**: `<input data-calm-date data-value="2026-12-24">`. The field shows "Thu, 24 Dec 2026" and keeps the ISO value in `data-value`. It closes itself 160ms after a pick.
- **Range**: `data-calm-date="range"` with `data-value` + `data-end`. Pick a start, hover previews the span, pick an end. Shows "12 – 19 Apr 2027".
- Limits: `data-min` / `data-max` (ISO) disable days outside.
- Keyboard: arrows move by day and week, Page Up/Down by month, Enter picks, Escape closes.
- Cells are at least 36px and grow to the density's tap target (44px on iPhone/iPad, 72px on the Pi).
- Events: `calm:change` → `{ value, start, end }` (ISO strings), plus a native `change` on the input.
