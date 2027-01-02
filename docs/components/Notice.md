[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Notice
A message that stays in the page until it stops being true: a sync that failed, old numbers, no internet. A toast is for something that just happened; a notice is for something that still is.

```html
<div class="calm-notice" data-tone="danger">
  <div class="calm-notice__text">
    <strong class="calm-notice__title">Northbank didn't sync</strong>
    <span class="calm-notice__body">You're seeing numbers from 9:42 am yesterday.</span>
  </div>
  <div class="calm-notice__actions"><button class="calm-btn" data-size="sm">Try again</button></div>
</div>

<div class="calm-notice" data-tone="warning" data-calm-offline hidden>
  <div class="calm-notice__text">You're offline. Changes are kept and sent when you're back.</div>
</div>
```

- **Tones:** none (information), `success`, `warning`, `danger`. The script adds the matching icon and tells screen readers.
- **Where:** at the top of what it's about. In a card, use `data-size="sm"`. One per page top: if two things broke, say so in one notice.
- **Say what still works** and what to do: "You're seeing numbers from 9:42 am yesterday. Try again."
- `data-calm-dismiss` on a button hides it and fires `calm:dismiss`. Only let people dismiss what they can safely forget.
- `data-calm-offline` shows and hides the notice with the connection.
