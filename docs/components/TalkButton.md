[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# TalkButton
One button, two ways of talking: hold it, speak and let go to send **one command**, or keep it **always listening** and turn it off with one tap. The bar shows one mic and nothing beside it. It handles looks, gestures and accessibility only: it never touches the microphone or the network. It reports events; your app does the listening.

```html
<!-- Phone: the raised centre of a bottom bar, clear of the home indicator -->
<nav class="calm-bottomnav">
  <button class="calm-bottomnav__item"><i data-icon="house"></i>Home</button>
  <div class="calm-talk"></div>
  <button class="calm-bottomnav__item"><i data-icon="layers"></i>All</button>
</nav>
<!-- The panel a tap opens (your typing sheet): Keep listening comes first -->
<button data-talk-keep="#talk"></button>

<!-- Desktop: the mic beside the ask box, with a panel under the box while it has focus -->
<div class="calm-ask">
  <input aria-label="Ask">
  <div class="calm-ask__panel"><button data-talk-keep="#talk"></button> …recent asks…</div>
</div>
<div class="calm-talk" id="talk" data-placement="top"></div>
```

**Touch**

| Do this | What happens |
| --- | --- |
| Hold, speak, release | Sends one command |
| Hold, swipe up 60px (more up than sideways), release | Listening locks on. Slide back down before letting go to undo |
| Hold, slide more than 80px any other way, release | Cancels. Slide back to keep talking |
| Tap (under 350ms) | Opens your typing panel |
| Tap Keep listening in that panel | Listening on, with no swipe needed |
| Tap while listening | Turns it off: no typing, no command |

In a top bar there is no room above, so there the swipe goes **down**.

**Mouse and keyboard**

| Do this | What happens |
| --- | --- |
| Hold the button, or hold Space | One command. Space is left alone in inputs, buttons, links, menus and dialogs |
| Press L while holding | Listening locks on. L means nothing at any other time, so it can't clash |
| Click into the ask box, then Keep listening | Listening on. The row shows its shortcut, Space + L |
| Esc | Cancels a hold, or turns listening off. An open dialog or menu closes first |

**Keep listening** (`data-talk-keep="#talk"`, or `talk.keep(el)`)
- Always include it in the panel that `calm:tap` opens. A swipe is hidden and not everyone can do it, so this row is the way in that anyone can find.
- CALMness fills in the words and icon. While listening it says "Stop listening"; when listening isn't offered it hides. Close your panel on `calm:listenstart`.
- `.calm-ask` with `.calm-ask__panel` is an ask box whose panel shows while anything inside has focus. Esc, or choosing Keep listening, closes it.
- For a button of your own, call `talk.lock()` inside its click.

**Events** (on the element, and they bubble)

| Event | Detail | Your app |
| --- | --- | --- |
| `calm:talkstart` | `by` | Start recording at once, so the first word isn't lost |
| `calm:talkend` | `by, reason: release, limit`, `ms` | Stop and send |
| `calm:talkcancel` | `reason: tap, away, escape, lock, interrupted` | Stop and drop what was said |
| `calm:tap` | `by` | Open typing |
| `calm:listenstart` | `by` | Start audio **here, before any await**: iPhones only allow it inside a direct action |
| `calm:listenstop` | `reason: person, quiet, hidden, lost, failed, removed` | Stop audio |

A tap sends `talkstart`, `talkcancel` (tap), `tap`. A lock sends `talkcancel` (lock), then `listenstart`: words said during that hold are dropped. The time limit (`maxHold`, 30 seconds) sends the command; it never starts listening, even when armed.

```js
var talk = Calm.talk('#talk');
talk.el.addEventListener('calm:listenstart', function () {
  mic.start().then(talk.listening, function () { talk.stop('failed'); }); // Starting… → Listening
});
talk.el.addEventListener('calm:listenstop', function () { mic.stop(); });
talk.recognised('Groceries this month');  // shown for 1.5 seconds
talk.stop('quiet');                       // or 'hidden', 'lost', 'failed': says why
talk.update({ lock: false });             // unavailable: no Keep listening, no hint
```

The app decides when 2 quiet minutes have passed, the page was hidden or the connection dropped, and calls `stop()` with the reason.

**In React:** render one empty `<div className="calm-talk" ref={ref} />` and call `Calm.talk(ref.current, options)` in an effect; return `talk.destroy`. If it is removed mid-hold or while listening, `destroy()` first fires `calm:talkcancel` (interrupted) or `calm:listenstop` (removed), so the microphone never stays on. To hear it, listen on the element itself (React may already have taken it off the page, so `document` won't), and remove your own listeners after `destroy()`, not before. It works inside `data-calm-managed`. To draw the inside yourself, render a `.calm-talk__button` (and `.calm-talk__again`): CALMness then only adds behaviour and `data-state`, and `calm:talkstate` carries every word and icon to show. Types: `CalmTalkOptions`, `CalmTalk`, `CalmTalkEvents`.

**Styling hooks:** `data-state` = `idle`, `holding`, `armed`, `cancelling`, `starting`, `listening`, `off`; `data-reason` when off; `data-heard` while a command shows; `data-lock="off"` when listening isn't offered.

**Calm and accessible**
- "Listening" stays in words the whole time it is on. The larger message steps back after 4 seconds. Starting looks different (dashed, soft) because it can't hear yet.
- Every state changes shape and words, never colour alone.
- **Size:** at least 44px for a finger, always. With a mouse, the top-bar mic is as tall as the fields beside it (`--calm-control-h`: 34px in compact), like every other control. On the Pi it is 56px.
- States are announced politely, except while holding, so nothing talks over you.
- "Listening is off" fades after 3 seconds. Other reasons wait until you touch the screen, then fade.
- Change any word with `words`, for example `{ quiet: 'Off after 5 quiet minutes' }`.
- Use one per screen. If two are visible, the first one answers Space.

**Floating.** Beside a sidebar, Home and All are already on screen, so a full-width bar is wasted. Put `data-float` on the `.calm-bottomnav`: while All is docked, only its mic stays, floating in the middle of the page. It's the same element, so turning an iPad doesn't interrupt listening. With no bar at all, use `<div class="calm-talk" data-placement="float">`. Either way the page gets room at the end, so the mic never covers the last card, and messages sit above it.
