[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Link
Text that goes somewhere, and the link that skips past the navigation.

```html
<a class="calm-skip" href="#main">Skip to content</a>

<p>Reminders arrive at 9 am. <a class="calm-link" href="#reminders">Change when reminders arrive</a></p>
```

- Underlined, always: colour alone doesn't say "link".
- Name where it goes: "Change when reminders arrive", never "click here".
- A link goes somewhere; a [Button](Button.md) does something. `calm-link` also works on a `<button>`, for a small action inside a sentence.
- Put `calm-skip` first in `<body>`. It appears on the first press of Tab.
