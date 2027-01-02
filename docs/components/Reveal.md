[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Reveal
Add `calm-reveal` and the element fades up 12px the first time it enters the viewport (`calm-dur-reveal`, `calm-ease-out`). Put `data-stagger` on the parent to delay each child by 40ms. Reveals run once and never on re-scroll; under reduced motion everything is simply visible.

```html
<div class="calm-grid" data-stagger>
  <div class="calm-card calm-reveal">First</div>
  <div class="calm-card calm-reveal">Second</div>
</div>
```

Use for sections and card groups below the fold, not for content in the first screen.
