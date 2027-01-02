[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# ToastGallery
Every kind of toast at once, drawn in place so they can be compared. In an app they come from `Calm.toast()` (see Toast) and stack at the bottom of the screen.

```js
Calm.toast({ title: 'Saved 3 purchases', tone: 'success', undo: function () { /* put them back */ } });
```

| Kind | Tone | Stays? | Actions |
|---|---|---|---|
| Confirm | success | 6 s with Undo | Undo |
| Info with a next step | info | 8 s | Open |
| Working | info + `loading` | until updated | none |
| Heads-up | warning | 8 s | See budget |
| Needs an answer | danger (`role="alert"`) | until answered | It was me · Lock card |
| Voice result | success, `icon: 'mic'` | 6 s | Undo |

The hairline under a timed toast shows time left; it pauses on hover and focus.
