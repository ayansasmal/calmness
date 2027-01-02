[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Accordion
Native `<details>`: the height animates open where the browser supports `interpolate-size` (Chromium, so the Pi and MacBook Chrome) and the body fades up everywhere else. The chevron rotates 180°.

```html
<details class="calm-accordion">
  <summary>Where does my data live? <i data-icon="chevron-down"></i></summary>
  <div class="calm-accordion__body">On your MacBook. Nothing leaves the house.</div>
</details>
```

Use for FAQs and secondary detail. Don't hide anything a person needs to complete the task.
