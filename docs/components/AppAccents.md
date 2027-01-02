[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# AppAccents
Every app shares the same components and swaps one accent: set `data-app` on `<html>` (or any container) and `--calm-accent-1…12` plus `--calm-on-accent` re-point.

```html
<html lang="en-AU" data-app="fintuition">   <!-- calm | fintuition | sous | pip -->
```

| `data-app` | Accent | For |
|---|---|---|
| `calm` (default) | indigo | shared tools, this system |
| `fintuition` | tide | money: trust with calm energy |
| `sous` | sage | groceries: fresh and grounded |
| `pip` | ember | home + Pi: warm, lamp-like at night |

**Accent themes (default only).** `data-accent="purple"` (iris) or `"orange"` (tangerine) re-tints the CALMness default, for shared tools that are not one of the apps. It works where there is no `data-app` or `data-app="calm"`; inside `fintuition`, `sous` or `pip` it is ignored, so each app keeps exactly one accent. From script: `Calm.setAccent('purple')`, or `Calm.setAccent(null)` to remove it.

Add character behind the page with a [pattern](Patterns.md); it takes the app's accent.

The last card shows the rule: `data-accent="orange"` set inside Fintuition has no effect.
