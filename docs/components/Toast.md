[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Toast
Short messages that appear and go away on their own: confirmations, progress, warnings, and alerts that need an answer.

```js
Calm.toast({ title: 'Saved 3 purchases', body: '$43.50', tone: 'success', undo: () => restore() });
const t = Calm.toast({ title: 'Syncing Northbank…', loading: true });      // spinner, waits
t.update({ title: 'Synced 12 transactions', tone: 'success' });            // same toast, now timed
Calm.toast.promise(sync(), { loading: 'Syncing…', success: n => `Synced ${n}`, error: 'Sync failed' });
Calm.toast({ title: 'Card used while you’re home', tone: 'danger',
  actions: [{ label: 'It was me' }, { label: 'Lock card', variant: 'danger', onClick: lock }] });
```

**Options:** `title`, `body`, `tone` (info · success · warning · danger), `icon`, `duration` (ms; `0` stays), `actions` ([{ label, onClick, variant }]), `undo` (adds Undo), `loading`, `id` (same id updates in place), `position` (`top`, `center`), `route` (where the screen just opened lives), `onDismiss(why)`.

**Behaviour**
- **Time you can see.** A hairline drains along the bottom while a toast is timed. It **pauses** while the pointer or focus is on the toast, or the page is hidden, so it never disappears while you're reading or reaching for Undo.
- **Sensible defaults.** Plain 4.2 s; with Undo 6 s; with other actions 8 s; loading and danger **wait** for you.
- **Danger is an alert.** It's announced assertively (`role="alert"`), stays until answered, and is never pushed out by newer confirmations. Everything else is a polite `role="status"`.
- **Three at most.** The oldest goes first. They sit above open dialogs, and swipe sideways to dismiss.
- **Where they appear.** Bottom-centre on phones and iPad (set `--calm-toast-offset` to clear the Home · mic · All bar), bottom-right on a Mac, top on the Pi kiosk with bigger type.
- **Teaches the way back.** After Ask or voice opens a screen, pass `route: ['All', 'Money', 'Recurring']`: a small line shows where it lives (read out as "Lives in All, then Money, then Recurring"), so next time it can be found without asking.
- **Speakable.** Buttons have real names, so "undo", "lock card" or "dismiss" work by voice.

**Writing them:** say what happened in the title ("Saved 3 purchases"), the detail in the body, and the verb on the button ("Undo", "Lock card"). No "Success!" titles, no exclamation marks.
