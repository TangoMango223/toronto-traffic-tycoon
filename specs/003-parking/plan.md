# 003 · Parking implementation plan

**Playable · tuning open** · [Player spec](spec.md) · [Play offline](../../toronto-traffic-tycoon.html) · [Tracker](tasks.md) · [Project principles](../../.specify/memory/constitution.md)

## Baseline and scope

In the original tap-to-park prototype, a matching column and row score instantly. A miss locks movement for 0.78 seconds and allows another attempt at the same bay. With codes 500000–500999 a scripted driver cleared all three in a median 5.05 seconds, with a range of 4.45–6.25 seconds. The simulation used 60 updates per second, 0.30 seconds to react to each new space, then one correct directional tap every 0.20 seconds. This measures spare time with accurate inputs. Human difficulty still needs testing.

Keep the existing offline scripts, high-level game loop, 13-second maximum, three lots, two-hit goal and scoring hooks. The live [parking rules](../../js/parking.js) deal seven venues, settle fees and record the last successful pillar. [Parking art](../../js/parking-art.js) draws the gauge, signs and location. The shared loop asks for the pillar after all five rounds if the player parked at least once.

## Generate the whole lot at setup

- Use the Parking seed supplied by [Course](../../js/course.js). Draw the level, then each lot's two rows, open or opening bays, crossing edges, obstacle times, claim deadline and band limits in a fixed order. Keep immutable descriptors separate from live state. Use lot-relative simulation time for every cue. Other inputs, artwork and results must consume no layout randomness.
- Build from valid combinations. Place a clear route first, then add hazards from the allowed set without occupying the same bay. Venue rules can require a repeated cart. A three-obstacle second lot can use a cart, a false vacancy and a line hog. Apply the level and slot rules from [US3](spec.md#us3--get-a-different-challenge-tomorrow).
- Validate using the movement and timing rules below. Reject layouts where every lot is beaten by moving to the nearest target immediately and turning on arrival. Check this with a 0.35-second initial reaction, held horizontal movement and a centred release. If the nearest target is tied, try both. Require at least one forced wait or change of target in the round.
- The current generator builds each layout directly. A retry limit and mirrored fallback belong to the earlier proposal for a search-based generator.

## Movement, input and timing

| State | Behaviour |
| --- | --- |
| Seek | Start at column 0. Tap to step immediately up to the lot edge, two to four steps either side of centre. A hold repeats after 0.29 s and every 0.15 s thereafter. Resolve the crossed edge before moving. Waiting on either side is safe. Opposing holds cancel. |
| Turn | On a fresh Up or Down press, test the bay at that instant. If clear, latch its band and contested status. Measure depth from elapsed hold time. Ignore further presses until release, full depth or timeout. |
| Reaction | Resolve once, call the shared hit or miss hook, apply local bonuses once, and show feedback for 0.40 s. Clear held controls on the cut. Increment lot index on every outcome. Finish after the third reaction. |

Use integer time units or a small boundary tolerance for deadline ties. Process events in chronological order including transitions within a frame. Match the actual input timestamp to the simulation clock. Check a release on the deadline before timeout, and a full-depth impact before a simultaneous timeout. A late release past the band but short of the wall is a fee-free miss. An occupied bay without an X counts as a car impact. No passive obstacle can resolve a lot.

[Game](../../js/game.js) already decrements the non-driving clock. Keep it authoritative. Derive the lot deadline from its start and cap the final reaction at the remaining round time. Never subtract the same elapsed time twice. Preserve existing finish scoring, fuel use and parking settlement. Pass a fee in dollars to the shared miss helper, with a named receipt line. Avoid a second direct wallet debit.

[Input](../../js/input.js) sends releases on key-up and pointer-up so even a quick tap between frames registers. Ignore OS repeat and duplicate pointer releases. Pointer cancellation, lost focus and pause must freeze a turn without grading it. On resume, show **HOLD AGAIN** with the original arrow. Freeze depth and both clocks until that direction is pressed again, then continue from the saved depth. Clear the latch on retry, title and round changes. Verify ordinary play and other games retain their existing controls.

## Drawing and legibility

Reuse the overhead cars and the 240 × 140 central safe area in [Streets](../../js/streets.js). Draw each P, X, warning path and crossing directly at the affected bay or edge. Keep the red player distinct with a roof chevron. Show the rival's ring and the line hog's inward arrows even in greyscale. Use the [shared HUD](../../js/interface.js) for the preview, lot clock, large gauge and changing one-line instruction. Use shapes for arrows and stars where the bitmap font lacks glyphs. Inspect the touch pads, low-fuel warning and reaction text together on a small screen.

## Verification before shipping

- Update the scripted Parking driver in [commute tests](../../tests/commute.test.cjs) to use real holds and releases. Exercise the actual step and scoring code. Keep the old tap strategy as a negative test.
- For 1,000 codes split between daily and random ranges, compare serialized descriptors on replay. Check tier proportions near 25 / 50 / 25 percent (±5 percentage points on that sample), all obstacle counts and both orientations. Log worst timing margins and fallback counts. Verify changes in earlier rounds leave the lots identical.
- Search clean routes including wait actions in 0.05-second increments, allowing 0.35 s to read a lot, at least 0.15 s between successive discrete commands and the actual movement repeat cadence. Aim for the centre of each band and leave 0.25 s before timeout. Validate each route with real inputs at 30, 60 and 120 Hz. Test the lost-race route separately starting at the contested column 0.35 s after expiry.
- Exercise all [acceptance checks](spec.md#acceptance-checks). Compare identical inputs and results, including automatic advance on idle. Run `node --test tests/commute.test.cjs`, then open the local HTML in a browser with keyboard and touch.

## Venue expansion and playtest rulings

The [playtest rulings](spec.md#playtest-rulings) govern the current build. The movement and layout search targets above are validation goals. The game builds lots directly from compatible combinations. [Parking tests](../../tests/parking.test.cjs) check routes outside the game.

| Overlap | Current rule or test |
| --- | --- |
| The gold pull-through skips the gauge, but the tap test expects zero parks. | Keep zero tap successes on ordinary Ps. Let a tap earn the single gold fallback. Tapping alone can never pass the round. |
| A line hog has a wider band than a standard Boxing Day space. | Teach it as an **earlier** stop. Use the stated 0.50–0.78 s band and compare miss rates before narrowing it. |
| Costco requires carts in all lots, IKEA requires a decoy and Sign Hell needs two bays. | Build the venue requirements first. Count its obstacles toward the tier budget. Allow the required cart to repeat. Treat a sign puzzle as a replacement for lot 2, with the same clock. Draw only compatible combinations. |
| A rival personality can block a column or stay in the aisle. | Keep the signed claim time authoritative. Move the obstruction off the required path if either route fails validation. Never block the fallback for the whole lot. |
| Validation, lost tickets and Pearson pricing can affect the same charge. | A $35 lost ticket takes precedence. Otherwise apply validation, then the venue fee if due. Pearson adds $1 per completed second. If cash falls short on an ordinary fee, take the free option and add nine minutes. |
| The memory prompt can delay the receipt or appear after three misses. | Show a location only after at least one park. Use the last successful space. Give the end-of-day prompt a short timeout and auto-advance on silence. Test the full idle commute. |

## Player review

Start with code `500000` to check the two signs and stop gauge. For the uncoached test, give players one unfamiliar code per level in varied order, then repeat the same codes. Avoid coaching before the first run. Record device, parks, reason for each miss, route taken and whether the player can explain what to do differently.

| Level | Proposed first-play pass rate | What to watch |
| --- | ---: | --- |
| Lunch rush | 65–80% | Can a player explain when to let go after lot one? |
| Saturday | 40–60% | Does watching for the cart change the route? |
| Boxing Day | 20–40% | Can players recognize the fallback after losing a race? |

Compare at least 20 first attempts per level before treating rates as useful tuning signals. If players cannot identify the problem, improve the warning before changing the timing. If everyone takes the same route, change the reward or obstacle placement. Record results in the tracker. These are design targets, not observed pass rates.
