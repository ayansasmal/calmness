[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Footer
The end of a page: brand and one-line description, up to four link columns, then a bottom row for version, licences and status. Links grow an underline from the left on hover.

```html
<footer class="calm-footer" data-compact>
  <div class="calm-footer__bottom"><span>Fintuition</span><div class="calm-footer__meta"><span>Pulled 9:42 am</span></div></div>
</footer>
```

- Full footer for docs, marketing-style pages and the system site.
- `data-compact` keeps only the bottom row: use it at the end of app screens (Fintuition, Sous) where navigation already lives in the side or bottom nav.
- On phones the columns go two-up, then everything centres below 560px.
- Never put primary actions in a footer.

> **Candidate.** Not in the core stylesheet yet (principle 8: a pattern joins once two apps need it). Load `calmness.candidates.css` to use it; the design-system `bundle.css` already includes it.
