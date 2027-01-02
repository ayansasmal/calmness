[CALMness](../../README.md) › [Docs](../README.md) › Patterns › Dashboards

# Dashboards

How people should read, open and arrange a dashboard, and how it should move while they do. The [Board](../components/Board.md) lays the cards out and does everything below.

## Reading

- **One card, one question.** The title asks it, the big figure answers it, and one short line says whether that is normal ("$312 ahead of usual").
- **Nothing important needs a hover.** The figure, its unit and its period are always printed. A tooltip only adds detail.
- **Most urgent first.** Put what needs action top left. Keep charts people explore lower down.
- **Say how fresh it is**, once, beside the page title ("Pulled 9:42 am").

## Opening

- **The whole card opens its page**, with a mouse, a tap, Enter, or by saying its title. A card never has two places to go.
- **On touch, a tap on a chart opens the card.** Dragging across a chart reads its values; it never scrolls the page sideways.
- **Coming back keeps your place.** Return to the same scroll position, with the same card in view.

## Arranging

Arranging is a mode, so nothing moves by accident. **Arrange** starts it and **Done** ends it. Cards don't open while it is on.

| | Move | Resize |
|---|---|---|
| **Mouse** | Drag the card | Press its size, such as "2 × 2", and pick on the grid |
| **Touch** | Drag the handle; elsewhere a finger scrolls | The same, on an iPad. A phone only moves cards |
| **Keyboard** | Focus the handle and press the arrow keys | Tab to the size, then the arrow keys |
| **Voice** | "Move Budgets", then "Move Budgets earlier" | "Size of Budgets", then "3 wide, 2 high" |

- **Say what to do once.** The first time Arrange opens, one line under the title says "Drag a card to move it. Press its size to change it." On a phone it says "Drag the handle to move a card." It goes after the first move and doesn't come back.
- **Every change can be undone** from a short message, and **Reset** brings back the original layout.
- **One hero.** Give the one number the screen is about a bigger figure with `data-hero` on its card, and the only `data-glass` on the page. Everything else stays equal.
- **Only offer sizes that help.** A card of two lines of text has no use for 3 × 3.
- **Columns:** 4 on an iPad, 6 on a laptop, 8 at most. Past that the cards grow instead. A card is at most 3 × 3.
- **A phone keeps one simple order.** Sizes don't apply there: small cards sit in pairs and the rest are full width.
- **Near the top or bottom edge, dragging scrolls** the page, and Escape puts the card back.
- **The chart suits the size:** a figure and a small line at 1 × 1; a full chart from 2 wide; fewer bars, no legend, when it is one row high.

## Motion

Movement should explain what changed, then get out of the way.

- **Move, don't resize.** Lay the new arrangement out once, then glide things there with `transform`. Animating a width or height makes every chart redraw on every frame, and that is what looks jittery.
- **The card under the pointer follows it exactly**, with no easing. The others glide aside in about 200ms, and only when the card's centre has passed theirs, so nothing flickers back and forth.
- **Letting go never jumps.** The card glides from where it was dropped to its place.
- **Charts draw themselves once**, when the page first opens. After a move, a resize or a refresh they are simply there.
- **Live figures change in place.** New data never reorders cards or moves the page.
- **One thing moves at a time**, for no longer than `--calm-dur-slow`, and never in a loop.
- **Reduced motion:** every change is instant, and nothing is lost.

## Check it

1. Can you answer each card's question at arm's length, without touching anything?
2. Can you do everything with a keyboard, and with one finger without dragging?
3. Drag a card slowly along the line between two others. Does anything flicker?
4. Turn on reduced motion. Does everything still work?
