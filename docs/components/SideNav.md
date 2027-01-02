[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# SideNav
The primary navigation on iPad and MacBook: sections, icon + label items, optional counts, and a collapse control that animates the width down to icons only (`data-collapsed`).

```html
<nav class="calm-sidenav" id="sidenav" aria-label="Sections">
  <div class="calm-sidenav__section">Money</div>
  <a class="calm-sidenav__item" href="#spending" aria-current="page"><i data-icon="wallet"></i><span class="calm-sidenav__text">Spending</span></a>
  <a class="calm-sidenav__item" href="#plan"><i data-icon="calendar"></i><span class="calm-sidenav__text">Plan</span><span class="calm-sidenav__count">2</span></a>
</nav>
```

Below 860px it becomes an off-canvas drawer: toggle `data-open` (use `data-calm-toggle="#id"` on a button). The current item uses the accent-3 fill with accent-12 text.
