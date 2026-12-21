[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Suggestions
Two or three things worth asking, shown as soft buttons under an ask or search field. They are how people find what they didn't know was there: seeing a suggestion and tapping it is easier than remembering what to ask.

```html
<div class="calm-suggest" data-label="Try asking">
  <button data-id="subs-up" data-feature="recurring"><i data-icon="repeat"></i>3 subscriptions went up</button>
  <button data-id="payday" data-feature="plan"><i data-icon="calendar"></i>What's safe until payday?</button>
</div>
```

- Each suggestion gets a **Not now** (✕) beside it, unless the group has `data-no-dismiss`. Tapping one fires `calm:suggest` (`{ id, text, feature }`); Not now fires `calm:dismiss` (`{ id, feature }`) and it fades out. When the last one goes, the group hides.
- Or fill it from code: `Calm.suggest.render('#suggest', list)`.

**Choosing which three:** `Calm.suggest.rank(candidates, history)`
- The app proposes candidates, each with a `relevance` from 0 to 1: how much it matters now (subscriptions just went up: 0.9; it's payday week: 0.7).
- The score is 0.7 × relevance + 0.3 × novelty, where novelty falls each time that place was opened (1, ½, ⅓…). Relevant things come first; among equals, the unfamiliar one wins.
- Not now hides a suggestion for 30 days; three Not nows hide it for good. One suggestion per place, three at most.
- History is plain data the app keeps: `Calm.suggest.opened(history, 'plan')` and `Calm.suggest.dismissed(history, 'payday')` return the updated copy. Keep it per device, so each person's suggestions follow what they have found.

**Keep it calm:** one group per screen, three at most, never a pop-up or a tour, and nothing that moves on its own. Write them as questions or short findings in the person's words, never as "Did you know…".
