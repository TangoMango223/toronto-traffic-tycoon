# Driving changes · Playtest build

[Spec](spec.md) · [Tasks](tasks.md)

## Driving

- `js/highway.js` generates 19–21 rows across 2–9 lanes, two splits and one width change. Reserve the top 7% of the existing width draw for wider roads. The top 2% reach nine lanes. Keep the other lane plans stable. A new event draw can change which hazards appear on older replay codes. It searches for adjacent reachable gaps while rejecting any three consecutive rows with a common safe lane. The search tracks the fewest lane changes needed to reach each open lane so a shortcut cannot bypass most of the traffic. The first gantry follows a reachable gap by seven metres. Its 800 m and 400 m markers exaggerate the short course for the joke. The final countdown uses actual metres.
- `js/drive.js` handles steering, braking, speed loss, recovery, horn, drafting, exit choices and commentary. One tap moves one lane. Hold to repeat. At zero hearts the round is lost immediately. The car keeps moving at up to 60 km/h for up to three seconds or until the drive ends. The remaining commute stops continue.
- `js/scene.js` projects the road and cars. `js/dashboard.js` shows damage, rage, lane occupancy, passenger directions and timed decisions. The gold underline marks the current lane. An X marks a blocker. A merging car signals once, then the lane strip shows its destination and frees the lane it leaves. Follow the exact route number as well as the name.
- **401 Express** draws one practice road at a time. In `js/game.js`, Next Drive carries forward only the previous seeds and pass results. Replay keeps that history and the current seed. After three drives New Run clears the history. The [active Daily lineup](../012-three-game-focus/spec.md) always goes from its single drive to cameras and the café. Both modes skip tolls, insurance and fuel stops and leave savings alone.
- `js/highway.js` assigns distance windows and reserves rows for the [event deck](../011-highway-chaos/spec.md#road-events) after planning a reachable path. `js/drive.js` advances events by distance. `js/scene.js` draws the moving vehicles, temporary visibility limit and exit markings. `js/dashboard.js` keeps the lane strip visible during warnings.
- The final gantry uses the last row’s safe lane at the 750 m line. Both gantries settle through the same scoring path. No extra state follows the drive except the existing full-lineup toll and stops.

## Full-day economy

- `js/wallet.js` records cents, time costs, credit, earnings and upgrades. The code draws the wallet and prices. Daily Commute uses a stock car and a balance fixed by that code. Friday pay and rent use the encoded date for Daily and the current Toronto date for Random Day. A claim raises the next Random Day premium by $6 per hit, capped at $30 total. Random Day renewals discount previous premiums by 25% after the drive. Only positive net earnings go to garage savings. Upgrades and premiums persist in this browser when local storage is available. Debt settles on the day's statement.
- `js/pitstop.js` runs the insurance choice, gas fork and one randomized pump task after the 401. Timeouts pay out of pocket and skip gas. Skipping consumes another 10 km of range. An empty tank costs 25 minutes. Four quick pushes save ten. The pump's $20 stop is a timing challenge. The receipt charges the displayed 12 L price.
- `js/game.js` handles the end of each round, the push prompt, pay and results. A successful drive needs 750 m and a remaining heart. A missed split adds three minutes independently of collisions.
- `js/interface.js` exposes the receipt and garage. The account uses fictional money only.
- [Coffee Run](../004-coffee-run/spec.md) can award Highway Miracle. `js/wallet.js` refunds up to $25 on a toll already paid or applies the credit to a later 407 charge. The receipt records unused credit at the finish.

## Verification and remaining tuning

Run `node --test tests/commute.test.cjs`. The full-throttle test follows the planned gaps for 1,000 codes. It waits 400 ms after the row or merge warning becomes visible and holds the chosen lane through each split. A separate check looks for shortcuts through every other open lane. Player testing is still needed for reaction time and joke pacing. Chrome smoke checks cover keyboard and emulated touch, claim and fuel choices, results, pause, menus and the review page.

Seasonal handling, winter tires, more elaborate landmark art, truck-obscured panels and multi-lane closures remain future work. The first build uses one-lane width changes, roadside names and numbered signs. The midnight hike is a receipt gag for now.
