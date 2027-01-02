[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Tabs
Sections of the same object, with an accent underline that slides to the selected tab. Panels fade up 6px on change. Arrow keys move between tabs.

```html
<div class="calm-tabs">
  <div class="calm-tabs__list">
    <button class="calm-tabs__tab" id="t1" aria-controls="p1" aria-selected="true">Overview</button>
    <button class="calm-tabs__tab" id="t2" aria-controls="p2">Forecast</button>
  </div>
  <div class="calm-tabs__panel" id="p1" role="tabpanel" aria-labelledby="t1">You've spent $2,140.</div>
  <div class="calm-tabs__panel" id="p2" role="tabpanel" aria-labelledby="t2" hidden>On track to save $610.</div>
</div>
```

Each tab has `aria-controls` pointing at its panel's id; unselected panels are `hidden`. Keep labels to one or two words.
