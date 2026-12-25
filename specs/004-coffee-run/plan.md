# Implementation plan · 004

[Spec](spec.md) · [Tasks](tasks.md) · [Play offline](../../toronto-traffic-tycoon.html)

## Visit flow

1. [Course](../../js/course.js) selects the commute or a single coffee slot. [Game](../../js/game.js) keeps Rush in that slot and derives a fresh deterministic seed for each visit. Replay starts the same mode from the beginning.
2. [Coffee Deck](../../js/coffee-deck.js) draws the employee, card, order, controls, layout and possible prize before input. Greg can affect the draw. His appearance leaves the chosen card’s mechanics alone.
3. [Coffee Shop](../../js/coffee.js) handles input, movement and deadlines. Cup Swap and Heist show two swaps over 2.4 seconds before the choice clock starts. Last Donut hides the box for 0.7, 1 or 1.4 seconds. A premature grab misses.
4. [Coffee Till](../../js/coffee-till.js) locks the first result and applies the [receipt rules](spec.md#us5--see-the-consequences-on-the-receipt--p1). The reaction lasts 0.8 seconds even on a last-instant catch. The shared loop awards a clear bonus or resets the streak.
5. The [window](../../js/coffee-window.js) draws the staff and queue. The [board](../../js/coffee-board.js) draws targets using the same positions as the rules. The [HUD](../../js/coffee-hud.js) shows active controls, time, wallet, coffee and the result.

## Timing

[Coffee Rush](../../js/coffee-rush.js) runs a separate café visit. The [scene and controls](../../js/coffee-rush-art.js) use the same tile coordinates as the crowd and pickups. See [US9](spec.md#us9--keep-playing-after-the-commute--p2) for shift times.

The `budgets` table in [coffee-deck.js](../../js/coffee-deck.js) gives each card an opening time and a minimum. The commute and Quick Coffee use the code to choose one of the three middle settings. For example, Last Donut ranges from 1.08 to 0.72 seconds of input time, while Broken Machine ranges from 3.95 to 3.40 seconds.

The first preview follows [Instruction time](../009-instruction-timing/spec.md) and can be skipped. Subsequent Rush visits start directly at the live cue. The result lasts 1.65 seconds in a single visit or commute and 0.7 seconds in Rush. Pausing clears held inputs. A suspended grip gets a short chance to re-engage.

## Money and records

[Wallet](../../js/wallet.js) handles cents, credit and Highway Miracle in either round order. The base purchase, selected tip and consequence are separate receipt entries. Rush and Quick Coffee use temporary funds. The best Rush streak can persist in local browser storage. Replay preserves the Rush flag and code. Entering that same number from the title gives the base Quick Coffee visit, which uses the drive-thru deck.

## Verification

Run `node --test tests/commute.test.cjs` from the project root. See [open playtests](tasks.md#open-playtests) for checks that still need a person at the controls.
