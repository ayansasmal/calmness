[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Upload
Adding files: a receipt, a photo of the fridge, a bank statement. Press it, drop files on it, or paste.

```html
<div class="calm-upload" data-max-mb="10">
  <label class="calm-upload__drop">
    <span class="calm-upload__title">Add receipts</span>
    <span class="calm-upload__hint">Photos or PDFs, up to 10 MB each</span>
    <input type="file" accept="image/*,.pdf" multiple>
  </label>
</div>
```

- It's a real file input, so a form sends it, and phones offer the camera.
- Files are listed with a small picture, the size and a way to remove each one.
- `accept` and `data-max-mb` are checked, and a file that doesn't fit is refused in words: "statement.zip isn't a type this takes."
- `calm:change` → `{ files }`. Fire `calm:clear` on it after sending.
- CALMness doesn't send anything. Show progress with a [ProgressBar](ProgressBar.md) if it takes more than a second.
