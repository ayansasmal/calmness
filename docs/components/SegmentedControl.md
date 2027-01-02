[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# SegmentedControl
Two to five mutually exclusive views or modes, with a thumb that glides between them (`calm-dur-base`, `calm-ease-in-out`).

```html
<div class="calm-seg">
  <button class="calm-seg__opt" value="month" aria-pressed="true">Month</button>
  <button class="calm-seg__opt" value="year" aria-pressed="false">Year</button>
</div>
```

Use it to switch a view in place: Week / Month / Year, Light / Dark. For navigating between sections, use Tabs; for more than five options, a Menu.

`calm:change` → `{ value }` (the button's `value`).
