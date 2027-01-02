[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# DeviceTile
A toggle tile for a light, fan, blind or appliance. Turning it on floods the tile with the accent **from the point you touched** (a clip-path circle over `calm-dur-slow`); it presses to 0.97.

```html
<button class="calm-tile" aria-pressed="true">
  <span class="calm-tile__icon"><i data-icon="lightbulb"></i></span>
  <span><span class="calm-tile__name">Living room</span><br><span class="calm-tile__state" data-on="On · 80%" data-off="Off">On · 80%</span></span>
</button>
```

Put the state in `calm-tile__state` with `data-on` / `data-off` text and it updates itself. `calm:change` → `{ on }`. In Pip it uses the warm ember accent so a lit tile reads like a lamp at night.
