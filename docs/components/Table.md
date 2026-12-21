[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Table
Data tables with a sticky header, hover rows, tabular numbers and click-to-sort columns.

- Mark sortable headers `data-sort="text" | "number"`; an arrow appears on hover and flips for descending. Rows re-enter with an 18ms stagger after a sort.
- Numeric cells: `data-num` (right-aligned, tabular). Give a cell `data-value` when its text isn't sortable as-is (dates, signed money).
- Money: colour with `calm-gain` / `calm-loss` **and** show the sign.
- `data-hide-sm` on less important columns hides them on phones. The wrapper scrolls sideways if it still doesn't fit.
