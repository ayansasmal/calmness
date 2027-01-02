[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# BottomNav
The bar at the bottom on iPhone and the Pi: Home, the mic and All. The current item turns accent and its icon lifts 2px with a gentle spring. It respects the iPhone safe area.

```html
<nav class="calm-bottomnav">
  <button class="calm-bottomnav__item" aria-current="page"><i data-icon="house"></i>Home</button>
  <div class="calm-talk"></div>
  <button class="calm-bottomnav__item" popovertarget="all-places" aria-haspopup="menu"><i data-icon="layers"></i>All</button>
</nav>
```

**Say each thing once.** When this bar is on screen, leave Home and All out of the header. Put `data-lean` on the header and the ask field shares one line with whatever is left, such as Hide amounts. The ask field stays, because typing is the way in when speech isn't working.
