# Code cleanup review

Reviewed `main` at `15749a6`. The first two findings affect players. The remaining items can ship independently. No changes to game rules, scoring or replay codes are proposed.

## 1. Give Speed Camera Hell one clock

[The camera timer](../js/cameras.js#L28-L35) resets to three seconds after each photo, discarding any fraction of a frame beyond the deadline. [The round timer](../js/game.js#L254-L264) keeps counting those fractions toward 12 seconds. The round can end before the fourth shot.

I reproduced this in Node on both `15749a6` and [PR #19](https://github.com/TangoMango223/toronto-traffic-tycoon/pull/19) at `28d1c79`. Both runs used code `500003` with the same input schedule.

| Simulated frame lengths | Recorded speeds in km/h | Result |
| --- | --- | --- |
| Constant 60 FPS | 77, 75, 43, 90 | 3/4 pass |
| Repeating 16, 17, 17, 16, 16, 17 ms | 77, 75, 43 | 2/4 miss |

To reproduce, start at READY. At the start of each frame, use `state.elapsed` to hold Down from 3.05 to 3.20 and 6.05 to 6.72 seconds, then Up from 9.05 to 9.86. Coast otherwise. Split each frame into [six simulation steps](../js/main.js#L39-L49). In the second run the car finishes inside the 80–100 band with 1.67 ms still on the camera timer.

Derive the next flash and its displayed countdown from the round clock. Process the final shot before settling the round. Add both schedules to the commute tests and require four outcomes, three hits and one fine in each. Keep the [existing three-of-four goal](../specs/001-commute-microgames/spec.md).

## 2. Use the wallet formatter in the camera footer

With an empty profile, `500003` opens with `$40.00` on the receipt and `$4000` on the [camera display](../js/interface.js#L398). I captured the text passed to the renderer on both commits above. Cash is already in cents. Use [Wallet.money](../js/wallet.js#L47-L49) and test a fractional balance such as 325 cents as well. Leave the ledger and parking validation thresholds alone.

## 3. Share the test loader

[Parking](../tests/parking.test.cjs#L7-L12) and [Union](../tests/union.test.cjs#L7-L12) copy the same script loader. [Commute](../tests/commute.test.cjs#L7-L39) maintains a separate script list and [Sardines](../tests/sardines.test.cjs#L8-L15) stubs four events. A new round can require edits in four places.

Extract the HTML-based loader into a test helper. Keep the offline script order, skip startup in `main.js` and return a fresh VM context per suite. Parking overrides `Course.build`, so sharing a live instance would change other tests. Keep the graphics and theme tests isolated.

## 4. Make the coffee deck safe to edit

[CoffeeDeck.deal](../js/coffee-deck.js#L271-L277) assumes Greg is the last employee and every card after the first 20 is special. Adding a regular card at the end silently makes it special. Define the five special cards explicitly and exclude Greg by name when building the regular staff pool. Preserve pool order, the extra regular entries and the sequence of random draws. Compare seeded deals before and after, including every tenth Rush visit.

## 5. Let each round declare who runs its timer

[The game loop](../js/game.js#L255) checks the names of two rounds and a flag for a third. Give Drive and CoffeeShop the same `ownsClock` flag [Union already uses](../js/union.js#L350). The loop can then read one property. Check that pit stops, coffee watch time and Union’s last possible boarding input behave exactly as before. Keep this refactor separate from the camera fix.

## 6. Trim unused exports

I found no callers outside their modules for `Drive.collide`, `Union.counter`, `CoffeeDeck.kinds`, `CoffeeDeck.prizes` or the `looks.today` getter. Remove just the public entries when next editing those files. Keep the internal functions and data. Recheck callers after pending changes land, including tests and historical HTML.

## 7. Keep historical code out of the build

[The build](../vercel.json) copies 31 scripts. The [game](../toronto-traffic-tycoon.html) requests 30. The only extra file is `js/crossing.js`, the old High Park round replaced by [TTC Sardines](../specs/006-ttc-sardines/spec.md). It adds 3,371 bytes to the deployment and zero requests to the game.

Keep the source for the frozen reviews in specs 001 and 002, which both reference it. Next time the build changes, copy assets referenced by the homepage into a clean output directory and [check](../tests/browser/build.cjs) for unexpected files under `dist/js`. This is low priority. The old `gta-traffic-hell.html` entry is a symlink, so there is no duplicate page to maintain.
