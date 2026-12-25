# 003 · Parking tracker

[Parking spec](spec.md) · [Plan and playtest](plan.md)

## Design

- [x] D01 Document the current difficulty and measure the existing round with scripted inputs.
- [x] D02 Propose distinct hazards, three levels, a stopping challenge and a recoverable final race.
- [x] D03 Sketch the routes, warnings and stop timing for review.
- [ ] D04 Review the one-shot rule, release gesture and difficulty targets with players.

## Playable · US1–6

- [x] T01 · US1 · Add three timed lots, committed turns, release handling, pause recovery and one resolution per lot.
- [x] T02 · US2 · Draw and resolve cart, geese, SUV, false vacancy, line hog and rival. Check warning clarity without colour or sound.
- [x] T03 · US3 · Generate all three lots from the round seed. Validate both final routes, the late fallback, warning overlap and the forced wait or detour.
- [x] T04 · US4 · Connect single-hit scoring, precision and rival bonuses, penalties, receipts and end-of-round results.
- [x] T05 · US1–4 · Test 1,000 codes, timing boundaries, pause, touch, keyboard, replay and all five games. Preserve the old tap strategy as a failing player.
- [ ] T06 · US1–4 · Collect first-play results and tune the three levels. Desktop and emulated touch checks are recorded below.
- [x] T07 · US5 · Venue rotation (Yorkdale, Pacific Mall, Costco, IKEA North York, Vaughan Mills, Pearson garage, downtown Green P) with one previewed modifier each, pull-through golden spot, rival personalities and snow-covered lines under winter themes.
- [x] T08 · US6 · Sign Hell lot, find-your-car callback, validation and lost-ticket receipt lines through the wallet rules.
- [x] T09 · Publish final controls and measured results in the README and this tracker.
- [x] T11 · US1, US6 · Trim parking cards and simplify the pillar choices.
- [x] T12 · US1–3 · Make available spaces and the approach easier to read, vary the lots and verify replay and reachability.
- [x] T13 · US1–3 · Vary lot sizes and obstacles, make parking easier to read in play and verify routes.

## Playtest log

**T13** · All 10 parking tests passed in the 49-test suite. The scripted driver cleared 1,000 codes at 30, 60 and 120 Hz on both final routes, including a late recovery. All six browser checks passed. Scripted Chromium runs scored 3/3 with arrows on **500061** (Pearson gate, raccoon and cart), WASD on **500000** at 360 × 640 (legal sign and late fallback) and emulated touchscreen laptop controls on **500009** at 1280 × 720 (beat the rival). First-time player feedback is still open.

**T12**

All eight parking tests passed in the 46-test suite. Across 1,000 codes at 30, 60 and 120 Hz, the scripted driver cleared all three lots and could still park after losing the race. A separate test followed the new directions across 1,000 codes, choosing the legal sign and taking the fallback after the rival parked.

Scripted Chrome runs on **500000** (Downtown Green P, Boxing Day) scored 3/3 with a keyboard at 960 × 540 and with emulated touch at 320 × 680. The keyboard run beat the rival and the touch run followed the directions back to the other space. Try **500014** for a reversing SUV at IKEA. Human difficulty tuning remains open.

| Code / level | Device | First parks / 3 | Replay parks / 3 | Final route | Cause of misses / change to try |
| --- | --- | --- | --- | --- | --- |
| | | | | | |

## Ticket feedback

- [x] T14 · US6 · Highlight the ticket and restricted hours on a successful illegal park.

## Documentation

- [x] T10 Check the sign windows, validation priority and last successful pillar against the current parking rules.
