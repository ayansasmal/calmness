[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Card
The basic surface: surface-1, a subtle border, radius-md, padding that follows density.

```html
<section class="calm-card">
  <div class="calm-card__head"><h2 class="calm-card__title">Budgets</h2><button class="calm-btn" data-size="sm" data-variant="ghost">Edit</button></div>
  <p class="calm-muted">$439 left of $3,150.</p>
</section>
```

- `data-elevated` adds shadow-1 when the card must lift off a busy page.
- `data-interactive` makes the whole card clickable: on MacBook it lifts 2px with shadow-2 on hover; everywhere it presses to 0.995.
- `data-tone="accent"` tints it for a single highlighted card (a question, a tip).
- `calm-card__head` + `calm-card__title` for a title row with an action.
