# PrivacyToggle
An eye button that hides every $ figure and other sensitive content on screen, for when someone is looking over your shoulder or the screen is shared. Press it again (or say "show amounts") to bring them back.

- **Mark content** with `data-calm-sensitive`: amounts, balances, account numbers, count-up stats. Put it on the number itself, not the card, so the labels stay readable.
- **Hidden text** becomes a fixed-width row of dots, so the width doesn't give away the size of the number. Screen readers hear "Hidden", or the text you give: `data-calm-sensitive="Balance hidden"`.
- **Charts:** put `data-calm-sensitive` on the chart. Its shape (the trend) stays; axis values, bar values, legend amounts, the donut total and tooltip values are blurred.
- **Inputs** show dots while hidden; images and canvases blur.
- **The button:** `calm-privacy` on a ghost icon-only button. Write it with its starting label and the eye icon; CALMness swaps it to eye-off and "Show amounts" while hidden. Change the words with `data-hide-label` and `data-show-label`.
- **State:** one switch for the whole app (`data-calm-private` on `<html>`), remembered on this device. `Calm.privacy(true | false)` sets it, `Calm.privacy()` reads it, and `calm:private` fires on change.

```html
<button class="calm-btn calm-privacy" data-variant="ghost" data-icon-only aria-label="Hide amounts" data-calm-tip="Hide amounts"><i data-icon="eye"></i></button>
<span class="calm-num" data-calm-sensitive>$2,140</span>
<div data-calm-chart="line" data-calm-sensitive>…</div>
```
