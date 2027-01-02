[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# EmptyState
What to show when there's nothing yet: a tinted icon, a one-line title that states the fact, a sentence on what will appear and when, and at most one action.

```html
<div class="calm-empty">
  <span class="calm-empty__icon"><i data-icon="receipt"></i></span>
  <span class="calm-title-3">No bills this week</span>
  <p class="calm-empty__body">When a bill is due within 7 days it will show up here.</p>
  <button class="calm-btn" data-variant="soft">Add a bill</button>
</div>
```

**Failed is not empty.** When loading broke, use the same shape with `data-tone="danger"`, and say what happened, what still works and how to try again:

```html
<div class="calm-empty" data-tone="danger" role="status">
  <span class="calm-empty__icon"><i data-icon="wifi-off"></i></span>
  <span class="calm-title-3">Couldn't load your bills</span>
  <p class="calm-empty__body">The bank didn't answer. Your other cards are up to date.</p>
  <button class="calm-btn" data-variant="soft"><i data-icon="rotate-cw"></i>Try again</button>
</div>
```

- Only the card that failed shows it; the rest of the page carries on.
- If there are older numbers, show those with a small [Notice](Notice.md) instead: old and labelled beats nothing.
- While trying again, put `aria-busy="true"` on the button.

Every card has four states to design: loading ([Skeleton](Skeleton.md)), empty, failed, and full.
