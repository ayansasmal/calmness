[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# SearchField
A search box with a mic, used at the top of All and inside the smart dropdown, or on its own.

```html
<div class="calm-search" data-standalone data-placeholder="Search transactions"></div>
```

- **Touch screens default to voice.** With a speech engine set (`Calm.voice.setEngine`, local Whisper), tapping the box listens: the mic lights up, your words appear in the box as you speak, and the results narrow live. The end button becomes a keyboard while listening, so one tap switches to typing.
- **Typing is the fallback, never a dead end.** No engine, mic blocked, or nothing heard for 5 seconds: it says "Didn't catch that" (or "Voice isn't available here") with **Type instead**, and keeps whatever it heard so you edit rather than retype.
- **Keyboards default to typing.** iPad with a trackpad and Mac start in typing mode; the mic is still there to switch.
- Force a mode for a region with `data-calm-input="voice"` or `"keyboard"` (useful for previews of a phone on a desktop).
- On its own: `<div class="calm-search" data-standalone data-placeholder="Search transactions"></div>` fires `calm:search` with `{ text, final, voice }`.
