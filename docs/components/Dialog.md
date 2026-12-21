[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Dialog
A native modal `<dialog>` that fades and scales in from 96% (`calm-dur-slow`, `calm-ease-out`) over a scrim, and animates out the same way. Escape and clicking the scrim close it.

Open with `data-calm-open="#id"` on a button (or `dialog.showModal()`); close with `data-calm-close` or a `<form method="dialog">`. Title states the decision; the confirming button repeats the verb ("Cancel subscription"), never "OK".
