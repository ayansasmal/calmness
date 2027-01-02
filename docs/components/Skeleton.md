[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Skeleton
Placeholder shapes with a slow shimmer (1.6s) while content loads. Match the shapes to the real layout; swap to content inside a `calm-swap` container and it cross-fades in. The shimmer stops under reduced motion.

```html
<div class="calm-card" aria-busy="true">
  <span class="calm-skeleton" style="height: 14px; width: 60%"></span>
  <span class="calm-skeleton" style="height: 32px; width: 40%"></span>
</div>
```
