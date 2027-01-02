[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# ListRow
Leading icon, title + subtitle, trailing value. Rows are separated by subtle hairlines inside a `calm-list`. Use a `<button class="calm-listrow">` when the row opens something: it gains a hover fill. Trailing numbers are tabular and right-aligned. Height follows density (40 / 52 / 80px).

```html
<div class="calm-list">
  <button class="calm-listrow">
    <span class="calm-listrow__lead"><i data-icon="train-front"></i></span>
    <span class="calm-listrow__text"><span class="calm-listrow__title">Leave by 7:58</span><span class="calm-listrow__sub">For the 8:12 to the city</span></span>
    <span class="calm-listrow__trail">14 min</span>
  </button>
</div>
```
