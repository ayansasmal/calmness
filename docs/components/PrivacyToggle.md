[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# PrivacyToggle
An eye button that hides every dollar figure on screen, for showing an app without its real numbers, someone looking over your shoulder, or a shared screen. Press it again (or say "show amounts") to bring them back.

- **Turn it on for a page** with `<html data-calm-privacy>`: amounts are **hidden until the eye is turned off**. Use `data-calm-privacy="shown"` to start shown instead. A `.calm-privacy` button anywhere also turns it on, but only the attribute on `<html>` can stop the first flash (below).
- **Masked by text, so nothing needs marking.** Every text node with a money amount ("$1,500", "−$45.00", "+$4,850", "US$1,000", "A$12", "$1.5K") becomes "$•••", and every coin quantity ("0.0111 BTC", "25 USDT") becomes "••• BTC". That includes text a framework adds or changes later (React updates, chart tooltips). Only the node's value is rewritten, never the node, so frameworks keep working; showing again restores the exact text. Times and units ("10 PM", "8 GB") are left alone.
- **Build an amount as one string** (`formatMoney(x)`, or a template string). `$` and the number in separate elements can't be recognised.
- **No flash:** with `data-calm-privacy` on `<html>`, CSS keeps the page blank until masking has started, so real numbers never show on load, not even for a frame.
- **Mark anything else** with `data-calm-sensitive`: account numbers, names, figures without a `$`. Text becomes a fixed-width row of dots, charts keep their shape with every number blurred, inputs show discs, images and canvases blur. Screen readers hear "Hidden", or your own words: `data-calm-sensitive="Balance hidden"`. Keep something visible with `data-calm-public`.
- **The button:** `calm-privacy` on a ghost icon-only button. Write it with its starting label and the eye icon; CALMness swaps eye and eye-off and "Hide amounts" / "Show amounts" (`data-hide-label`, `data-show-label` change the words).
- **State:** remembered on this device. `Calm.privacy(true | false)` sets it, `Calm.privacy()` reads it, `data-calm-private` is on `<html>` while hidden, and `calm:private` fires on change.

```html
<html lang="en" data-calm-privacy>
…
<button class="calm-btn calm-privacy" data-variant="ghost" data-icon-only aria-label="Show amounts" data-calm-tip="Show amounts"><i data-icon="eye-off"></i></button>
<p>Safe to spend $2,720 this week</p>          <!-- masked by pattern, no attribute needed -->
<span data-calm-sensitive>ending 0042</span>   <!-- not money, so marked -->
```
