[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Table
Data tables with a sticky header, hover rows, tabular numbers and click-to-sort columns.

```html
<div class="calm-table-wrap">
  <table class="calm-table">
    <thead><tr><th data-sort="text">Merchant</th><th data-sort="number" data-num>Amount</th></tr></thead>
    <tbody><tr><td>Opal top-up</td><td data-num data-value="-40">−$40.00</td></tr></tbody>
  </table>
</div>
```

- Mark sortable headers `data-sort="text" | "number"`; each becomes a button, so the keyboard, a screen reader and voice can sort too. The arrow appears on hover or focus (always, faintly, on touch) and flips for descending. Rows re-enter with an 18ms stagger after a sort.
- Numeric cells: `data-num` (right-aligned, tabular). Give a cell `data-value` when its text isn't sortable as-is (dates, signed money).
- Money: colour with `calm-gain` / `calm-loss` **and** show the sign.
- `data-hide-sm` on less important columns hides them on phones. The wrapper scrolls sideways if it still doesn't fit.
