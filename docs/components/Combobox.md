[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Combobox
**Pick from a list, with search.** Use when there are more than about 7 options, or people know what they're looking for (accounts, payees). Free text isn't allowed: leaving the field puts back the last real choice.

- **Built on a native `<select data-calm-combo>`**, so forms, `name` and `value` keep working and the `<select>` stays the source of truth. Options can carry `data-icon` and `data-hint`; `<optgroup>`s become small group names under a thin line.
- **Typing filters**: best match first (whole name, then start, then any word, then close spellings), matched letters bold. Screen readers hear how many match.
- **Keys:** ↓ opens, ↑↓ move, Enter picks, Escape or Tab closes and keeps the old value. Follows the WAI-ARIA combobox pattern (`role="combobox"`, `aria-activedescendant`).
- **Phone:** opens a bottom sheet with the voice-first SearchField at the top, already listening (you tapped to open it). Saying an exact name picks it.
- **Events:** `change` on the `<select>`, plus `calm:pick` with `{ value, label }`. After changing the options in code, call `Calm.combo(select).refresh()`.

```html
<label class="calm-field"><span class="calm-field__label">Account</span>
  <select data-calm-combo name="account">
    <option value="northbank" data-icon="landmark" data-hint="Everyday · ending 0042">Northbank Everyday</option>
  </select>
</label>
```
