[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# VoiceCommands
Say what you see. Every visible button, link, tab, chip and field is a voice command named by its **accessible name**, the same name screen readers and Apple Voice Control use. There is nothing to register.

```js
Calm.voice.run('remove weekends');   // presses the chip's × button named "Remove Weekends"
Calm.voice.run('slide 2');           // two carousels → numbers appear; then
Calm.voice.run('2');                 // picks number 2
Calm.voice.run('eating out last 3 months'); // → { status: 'none' } for your intent layer
```

**Make controls speakable**
- Visible text is the name: `<button>Save 3</button>`.
- Icon-only: `aria-label="Search" data-calm-tip="Search"`.
- If `aria-label` is used, it must contain the visible text (WCAG 2.5.3 Label in Name).
- Name what a control acts on: `Remove Weekends`, not `Remove`.
- Extra phrasings: `data-calm-say="pin|save view"`. Never speakable: `data-calm-voice="off"`.

**Resolving:** leading verbs ignored ("tap", "open", "go to"); exact name wins; misheard words still match; on-screen beats off-screen; ties show numbers; long requests return `none`. "Show numbers" numbers everything on screen.

**Speech:** plug an engine in with `Calm.voice.setEngine({ start, stop })`. Partial text arrives as `calm:transcript` events for a live transcript; the final text runs as a command. No engine means typing, through the same `run()`.

**Checks:** `npm run check` and `Calm.voice.audit()` flag controls with no name, a name that doesn't contain the visible label, or an icon-only button with no hint.
