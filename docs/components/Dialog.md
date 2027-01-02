[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Dialog
A native modal `<dialog>` that fades and scales in from 96% (`calm-dur-slow`, `calm-ease-out`) over a scrim, and animates out the same way. Escape and clicking the scrim close it.

```html
<button class="calm-btn" data-calm-open="#cancel-sub">Cancel subscription</button>

<dialog class="calm-dialog" id="cancel-sub" aria-labelledby="cancel-title">
  <form method="dialog" class="calm-dialog__inner">
    <h2 class="calm-dialog__title" id="cancel-title">Cancel Stan subscription?</h2>
    <p class="calm-muted">You'll keep access until 4 January.</p>
    <div class="calm-dialog__actions">
      <button class="calm-btn" value="keep">Keep it</button>
      <button class="calm-btn" data-variant="danger" value="cancel">Cancel subscription</button>
    </div>
  </form>
</dialog>
```

Open with `data-calm-open="#id"` on a button (or `dialog.showModal()`); close with `data-calm-close` or a `<form method="dialog">`. Title states the decision; the confirming button repeats the verb ("Cancel subscription"), never "OK".
