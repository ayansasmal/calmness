[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# ComboboxCreate
**Pick, or add new and select it.** The Combobox with `data-calm-combo="create"`, for lists people grow themselves: categories, merchants, tags.

- **"+ Add 'coffee beans'" is always the last row**, and only when nothing matches exactly. The check ignores capitals, accents and extra spaces, so "Groceries" and "groceries " can't both exist.
- **Close matches come first.** "grocery" lists Groceries above the Add row, and "coffee beans" lists Coffee, so people see what already exists before adding.
- **Adding is instant.** One tap, and it's selected. Details (icon, budget) can be edited later.
- **Voice never adds on its own.** Saying "coffee beans" shows the Add row; it waits for a tap, like money does. Saying an exact name picks it.
- **Saving:** `calm:create` fires on the `<select>` (cancelable) with `{ label, value, waitUntil(promise) }`. Pass your save to `waitUntil`; the row shows a spinner, then the new option is added and selected. Resolve with the stored value or `{ value, label, group }`; reject and the row says "Couldn't add" with a retry.

```js
category.addEventListener('calm:create', (e) => {
  e.detail.waitUntil(api.addCategory(e.detail.label)); // → { value, label }
});
```
