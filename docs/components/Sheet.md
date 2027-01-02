[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Sheet
A `<dialog class="calm-dialog calm-sheet">` that rises from the bottom (with a grab handle) on iPhone and the Pi, and slides in from the right as a full-height side panel on iPad and MacBook. Use for filters, details and quick edits that keep the page in view.

```html
<button class="calm-btn" data-calm-open="#filters">Filter</button>

<dialog class="calm-dialog calm-sheet" id="filters" aria-labelledby="filters-title">
  <div class="calm-dialog__inner">
    <h2 class="calm-dialog__title" id="filters-title">Filter transactions</h2>
    <label class="calm-check"><input type="checkbox" checked>Income</label>
    <div class="calm-dialog__actions"><button class="calm-btn" data-variant="primary" data-calm-close>Show 42 results</button></div>
  </div>
</dialog>
```
