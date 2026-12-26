[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Header
The sticky app bar: brand, top navigation, then actions on the right. It is translucent with a background blur, and a hairline appears once the page scrolls (`data-scrolled`, set automatically).

Height follows density. On phones hide the top nav (`data-hide-sm`); places live in the [All menu](AllMenu.md).

**With an ask field:** give the field `calm-header__ask`. It sits beside the buttons when there is room, and takes its own full line under them on a phone, so nothing falls off the edge.

```html
<header class="calm-header">
  <button class="calm-btn" data-variant="ghost"><i data-icon="house"></i>Home</button>
  <div class="calm-search calm-header__ask" data-standalone data-placeholder="Ask"></div>
  <div class="calm-header__actions"><button class="calm-btn" data-variant="ghost">All</button></div>
</header>
```
