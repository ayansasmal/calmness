[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# AmbientPanel
Pip's idle screen on the 7" Pi: a very large clock whose colon breathes, the date, then an autoplaying carousel of glanceable cards (train, weather, calendar). Run it with `data-density="kiosk"`, `data-theme="dark"`, `data-app="pip"` and `data-kiosk` (hides the cursor and text selection) on `<html>`.

```html
<div class="calm-ambient">
  <div><div class="calm-ambient__time" data-calm="clock"></div><div class="calm-ambient__date" data-calm="date"></div></div>
  <div class="calm-carousel" data-autoplay="8000" style="--_slide: 100%">
    <div class="calm-carousel__track">
      <div class="calm-carousel__slide calm-card"><span class="calm-label">Next train · 8:12</span><span class="calm-title-2">Leave in 14 min</span></div>
    </div>
  </div>
</div>
```

`data-night` dims and warms the whole screen for late evenings. A full working page is `demo/pip-kiosk.html` in the repo.
