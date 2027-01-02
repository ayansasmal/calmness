[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Carousel
A scroll-snap carousel: swipe on touch, arrow buttons on MacBook (hidden on touch screens), and Left/Right keys when focused. Dots stretch into a pill for the current slide, and neighbouring slides scale to 94% and dim slightly (scroll-driven, Chromium).

```html
<div class="calm-carousel">
  <div class="calm-carousel__track">
    <div class="calm-carousel__slide calm-card">First</div>
    <div class="calm-carousel__slide calm-card">Second</div>
  </div>
  <div class="calm-carousel__bar"><div class="calm-carousel__dots"></div></div>
</div>
```

- Width of a slide: `--_slide` on the carousel (default 86%, use 100% on the Pi).
- `data-autoplay="8000"` advances every 8s, **pauses while touched, hovered or focused**, and never runs under reduced motion. Autoplay is for the Pi's ambient screen only.
- `calm:change` → `{ index }`.
