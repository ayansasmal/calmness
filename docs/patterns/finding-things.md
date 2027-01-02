[CALMness](../../README.md) › [Docs](../README.md) › Patterns › Help people find things

# Help people find things

How someone gets from "I want…" to the right screen, and how they learn what's there to want in the first place. This page shows how the navigation pieces of CALMness fit together. They are **candidates**: Fintuition is the first app using them, and each one joins the core once a second app (Sous or Pip) needs it.

## The idea

**Ask helps people reach things. It does not, on its own, help them discover things.** A question or a spoken command depends on remembering that something exists and roughly what it's called. Seeing it and picking it is easier, because recognising something needs less memory than recalling it. So CALMness pairs the two: what you can *see* teaches what you can *ask*, and every answer teaches where things live.

From strongest to weakest, the ways a person finds a feature:

| How | CALMness piece | What it does |
| --- | --- | --- |
| **Visible** | Home tiles; [AllMenu](../components/AllMenu.md) docked as a sidebar on wide screens (`data-dock-at`) | The place is on screen without opening anything. On a desktop, hidden navigation is much harder to find, so wide windows show All open. |
| **In context** | A tile's own link; [EmptyState](../components/EmptyState.md) with a next step | The next step sits where the question comes up. |
| **Marked once** | Not-opened dot (`data-calm-new`) | A quiet dot on places this device has never opened, on the All button too. Opening one clears it. |
| **Suggested** | [Suggestions](../components/Suggestions.md) and `Calm.suggest.rank` | Up to three questions under the ask bar, chosen by what matters now and what's unfamiliar. Not now rests one for 30 days. |
| **Searchable** | All search and voice with other names (`data-calm-also`), closest matches | "subscriptions" finds Recurring and shows which name matched; a miss offers the three closest places before Ask. |
| **Askable** | Ask bar or mic; [Toast](../components/Toast.md) with `route` | The answer opens the screen, and the toast says where it lives ("All › Money › Recurring") so next time no question is needed. |

## Who does what

CALMness draws, ranks and fires events. **It stores nothing.** The app keeps what each device has opened and dismissed, and decides what's relevant:

1. **One list of places.** Give every screen a name, other names (`data-calm-also`) and an id. All, voice, Ask and suggestions should all read this one list, so a new screen is findable everywhere at once.
2. **Remember per device.** Listen for `calm:seen`, `calm:suggest` and `calm:dismiss`, and keep the counts per device (a random id, stored with the app's data). Two people sharing an app then each see what *they* haven't found.
3. **Set the attributes.** `data-calm-new` on places never opened on this device; `Calm.suggest.rank(candidates, history)` for the ask bar; `Calm.seen(id)` when a place is reached by Ask or a link.
4. **Teach the route.** When Ask or voice opens a screen, toast it with `route`.

```html
<button popovertarget="all"><i data-icon="layers"></i>All</button>
<div class="calm-menu" id="all" popover role="menu" aria-label="All places"
     data-pointed data-search="Find a place" data-section-max="3" data-dock-at="1100" data-open-at="1600" data-fold>
  <div class="calm-menu__sep">Money</div>
  <a class="calm-menu__item" role="menuitem" href="/recurring" data-calm-also="subscriptions, bills, renewals"><i data-icon="repeat"></i>Recurring</a>
  <a class="calm-menu__item" role="menuitem" href="/plan" data-calm-new="plan" data-calm-also="forecast, payday, afford"><i data-icon="calendar"></i>Plan</a>
</div>

<div class="calm-suggest" id="suggest" data-label="Try asking"></div>
```

```js
let history = loadHistory();                       // { opened: { plan: 2 }, dismissed: { payday: { count: 1, last } } }
Calm.suggest.render('#suggest', Calm.suggest.rank([
  { id: 'subs-up', text: '3 subscriptions went up', feature: 'recurring', icon: 'repeat', relevance: 0.9 },
  { id: 'payday', text: "What's safe until payday?", feature: 'plan', icon: 'calendar', relevance: 0.7 },
], history));
document.addEventListener('calm:seen', (e) => save(history = Calm.suggest.opened(history, e.detail.id)));
document.addEventListener('calm:dismiss', (e) => save(history = Calm.suggest.dismissed(history, e.detail.id)));
// After Ask opened Recurring:
Calm.toast({ title: 'Opened Recurring', icon: 'mic', route: ['All', 'Money', 'Recurring'] });
Calm.seen('recurring');
```

## Keep it calm

- **One hint per screen.** Suggestions *or* an empty-state nudge, not both. Never a tour, a pop-up or a badge count.
- **Hints go away.** A dot clears when opened; a suggestion rests after Not now and gives up after three.
- **Voice is a shortcut, never the only way.** Everything that can be said can also be seen and tapped.
- **Words are interface.** Suggestions are questions or findings in the person's words ("3 subscriptions went up"), never "Did you know…".

## Try it

The [wide-screen demo](https://ayansasmal.github.io/calmness/demo/wide.html) has all of it: All docks as a sidebar from 1100px and folds to your pins, "subscr" finds Recurring, "trnsport" offers Transport, Plan and Gifts carry dots, and the suggestions learn as you open and dismiss them.
