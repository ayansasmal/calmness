[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# HeroBanner
The opening statement of a page: eyebrow, a large title (max 18 characters per line), one paragraph, up to two actions, and slow drifting accent discs behind (14s, paused under reduced motion).

```html
<div class="calm-hero">
  <div class="calm-hero__art" aria-hidden="true"><span></span><span></span><span></span></div>
  <span class="calm-hero__eyebrow">Sous</span>
  <h1 class="calm-hero__title">Use it before you lose it.</h1>
  <p class="calm-hero__body">What's in the fridge, and what to cook first.</p>
  <div class="calm-hero__actions"><button class="calm-btn" data-variant="primary" data-size="lg">See what's expiring</button></div>
</div>
```

Tones: default (accent-3 tint), `data-tone="solid"` (accent-9 with on-accent text) for a single standout moment, `data-tone="plain"` for neutral pages. One hero per page, at the top.

> **Candidate.** Not in the core stylesheet yet (principle 8: a pattern joins once two apps need it). Load `calmness.candidates.css` to use it; the design-system `bundle.css` already includes it.
