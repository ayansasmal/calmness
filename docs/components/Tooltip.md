[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Tooltip
A short label for icon-only buttons, shown **below** the component after a 350ms hover or on keyboard focus (it flips above when there's no room at the bottom of the screen). Add `data-calm-tip="Search"` to the element; `data-calm-tip-side="right"` is used by the collapsed SideNav. One shared tooltip is reused for the whole page, built on `popover="manual"`, and it slides 4px down into place. Touch screens never see tooltips, so never put essential information in one.

```html
<button class="calm-btn" data-icon-only aria-label="Search" data-calm-tip="Search"><i data-icon="search"></i></button>
```
