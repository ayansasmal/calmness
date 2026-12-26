[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# PinButton
A pin beside a page's title. One tap keeps the page at the top of All (see AllMenu, Pins), and a toast offers Undo. The pin fills in while the page is pinned.

```html
<h1>Recurring</h1>
<button class="calm-pin" data-pin-id="recurring" data-pin-label="Recurring"></button>
```

- `data-pin-id` is the id the menu uses for the same page. All pins and menus on the page stay in step.
- **Pages that can also be a Home tile:** add `data-pin-home="on"` or `"off"`. The pin then asks where: in the All menu, on Home, or both. Home fires `calm:pinhome` (`{ id, label, on }`).
- `calm:pin` carries the whole list (`pins`): save it, and give it back with `Calm.pins.set(ids)`.
- `data-no-toast` leaves out the toast.
- **In React** (inside `data-calm-managed`): render the empty button and call `Calm.pins.button(ref.current, { id, label, home })` in an effect; return `destroy`.
- Read as "Pin Recurring", pressed or not. 44px, and speakable: "pin recurring".
