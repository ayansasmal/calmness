[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Form
Fields in one column, a clear answer when something is missing, and no lost changes.

```html
<form class="calm-form" id="bill" data-guard>
  <label class="calm-field"><span class="calm-field__label">Bill name</span><span class="calm-field__control"><input name="bill" required></span></label>
  <div class="calm-form__row">
    <label class="calm-field"><span class="calm-field__label">Amount</span><span class="calm-field__control"><input name="amount" type="number" min="1" required data-missing="Enter what the bill costs."></span></label>
    <label class="calm-field"><span class="calm-field__label">Remind me at <span class="calm-field__optional">(optional)</span></span><span class="calm-field__control"><input name="time" type="time"></span></label>
  </div>
  <div class="calm-form__actions"><button class="calm-btn" data-variant="primary">Save bill</button></div>
</form>
```

```js
document.getElementById('bill').addEventListener('calm:submit', async function (e) {
  const answer = await save(e.detail.values);              // your request
  if (answer.errors) Calm.form(this).errors(answer.errors); // { bill: 'You already have a bill called that.' }
  else Calm.form(this).saved();
});
```

- **Nothing is wrong before the first try.** On submit, each field says what it needs, and a summary at the top lists them all as links. With one problem, the cursor goes straight there. Each message goes the moment its field is right.
- **The rules are the browser's own:** `required`, `type="email"`, `min`, `max`, `minlength`, `pattern`. CALMness writes them as plain sentences. Your own words: `data-missing` and `data-error` on the input.
- **Mark what's optional,** not what's required. Most fields should be needed, or not be there.
- **Unsaved changes.** The form has `data-dirty` while something differs from the last save, and fires `calm:dirty`. A `.calm-savebar` inside it appears by itself. `data-guard` asks before the page is closed.
- Settings that act at once (a [Switch](Switch.md)) don't belong in a form with a Save button.
- **Destroying things** needs a [Dialog](Dialog.md) that names them, or better, an Undo.
