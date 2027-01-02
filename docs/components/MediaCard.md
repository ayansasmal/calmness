[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# MediaCard
A card with a 16:9 art area (21:9 on phones) and a body. On hover the art zooms 6% over `calm-dur-slow`. Use for app launchers, articles and week-by-week content. Put a photo `<img>` or a large icon in `calm-media__art`.

```html
<article class="calm-card calm-media" data-interactive>
  <div class="calm-media__art"><i data-icon="wallet" style="width: 48px; height: 48px"></i></div>
  <div class="calm-media__body"><span class="calm-card__title">Fintuition</span><span class="calm-caption">Spending, subscriptions and plans</span></div>
</article>
```

> **Candidate.** Not in the core stylesheet yet (principle 8: a pattern joins once two apps need it). Load `calmness.candidates.css` to use it; the design-system `bundle.css` already includes it.
