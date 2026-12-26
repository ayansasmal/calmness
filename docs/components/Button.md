[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Button
The one control for doing things: press-in feedback, five variants, three sizes, and a busy state.

- **primary** (`data-variant="primary"`): the one thing the screen is for. At most one per view.
- **soft**: secondary actions that still deserve the accent (Add category).
- default (no variant): neutral actions (Export).
- **ghost**: toolbar and inline actions, icon-only buttons.
- **danger**: destructive confirmation only, never as the first button a person meets.

Sizes: `data-size="sm" | "lg"`. Height follows density (34 / 44 / 56px on MacBook / iPhone-iPad / Pi).
On touch screens small buttons keep their look but answer to a 44px tall area.
Icon-only: add `data-icon-only` and an `aria-label`. Busy: set `aria-busy="true"` and the label is replaced by a spinner.
Wording: verb first, sentence case: "Save budget", "Cancel subscription".

Motion: hover tint in `calm-dur-instant`; press scales to 0.98 in `calm-dur-fast` with `calm-ease-out`.

```html
<button class="calm-btn" data-variant="primary">Save budget</button>
<button class="calm-btn" data-icon-only aria-label="Search" data-calm-tip="Search"><i data-icon="search"></i></button>
```
