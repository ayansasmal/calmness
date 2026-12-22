[CALMness](../../README.md) › [Docs](../README.md) › [Components](README.md) · [Live demo](https://ayansasmal.github.io/calmness/demo/)

# Meter
One bar that shows how a total splits into parts, like the storage bar on a Mac: spending against a budget, where a month's money went, how full a disk is.

- **Pieces** sit side by side in a 20px pill, each as wide as its share, with a 2px gap. A tiny share stays at least 3px wide so it never vanishes.
- **The rest** of the total is left empty (the sunken surface) and listed in the legend with a hollow dot, named "Left" unless you say otherwise.
- **Over the total**, the bar is simply full, ringed in the danger colour, and the legend ends with "Over by $200".
- **Each piece's own budget:** give a piece a `limit` and its legend row says what's left or over under the name: "$40 left" in green, "$18 over" in red, "All used" in grey. A piece past its limit is also ringed in a red halo in the bar, and the spoken label says it too ("Eating out $318 ($18 over)").
- **Colours** come from the chart palette in order (chart-1 to chart-6), with chart-7 as the neutral for "Other", so a meter matches the other charts in light and dark.
- **Never colour alone:** the legend gives every name and value, and the bar's spoken label lists every piece and amount ("Spent against budget: Rent $1,160, Groceries $633, Left $288").
- **Motion:** the pieces grow in from the left, one after another; with reduced motion they're simply there. Changing the values slides the widths.
- **Privacy:** legend values are text, so hidden amounts mask them ("$•••"), and the spoken label is masked too. The proportions stay visible; `hideShares: true` (or `data-private="shares"` on the bar) draws equal pieces while amounts are hidden.

```js
Calm.meter('#budget', {
  label: 'Spent against budget', format: 'currency', total: 2081,
  pieces: [{ name: 'Rent', value: 1160, limit: 1200 }, { name: 'Groceries', value: 633, limit: 600 }],
  select: true,             // pieces and legend rows fire calm:select { id, name, value, index }
  // legend: false, rest: 'Free' | false, hideShares: true
});
```

Calling it again on the same element updates it. Hand-written markup works too (the legend is optional):

```html
<div class="calm-meter" role="img" aria-label="Spent against budget: Rent $1,160, Groceries $633, Left $288">
  <span class="calm-meter__piece" style="--_v: 0.557; --_c: var(--calm-chart-1)"></span>
  <span class="calm-meter__piece" style="--_v: 0.304; --_c: var(--calm-chart-2)"></span>
</div>
<ul class="calm-meter__legend">
  <li data-has-note><span class="calm-meter__dot" style="--_c: var(--calm-chart-1)"></span><span class="calm-meter__name">Rent</span> <b class="calm-num">$1,160</b><span class="calm-meter__note" data-left>$40 left</span></li>
  <li><span class="calm-meter__dot" style="--_c: var(--calm-chart-2)"></span>Groceries <b class="calm-num">$633</b></li>
  <li data-rest><span class="calm-meter__dot"></span>Left <b class="calm-num">$288</b></li>
</ul>
```

`--_v` is the share from 0 to 1. For a row with its own limit, add `data-has-note` to the `<li>` and a `calm-meter__note` with `data-left` (green) or `data-over` (red). To make markup pieces pressable, give them (or a `<button class="calm-meter__item">` in the legend) a `data-id`. The legend is two columns on a phone and more on wider screens.

**Meter or Donut?** A meter for one total against a limit, read left to right; a donut for a share of the whole with no limit. **Meter or ProgressBar?** ProgressBar for one amount against a goal.
