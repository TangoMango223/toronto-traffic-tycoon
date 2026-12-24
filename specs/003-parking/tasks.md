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
- [ ] T12 (codex, in progress) · US1–3 · Make available spaces and the approach easier to read, vary the lots and verify replay and reachability.

## Playtest log

All five parking tests passed in the 30-test suite. Across 1,000 codes at 30, 60 and 120 Hz, the scripted driver cleared all three lots and could still park after losing the race. Chrome checks covered keyboard and emulated touch at 960 × 540 and 320 × 680. Use code **500000** to start at Downtown Green P on Boxing Day. Human difficulty tuning remains open.

| Code / level | Device | First parks / 3 | Replay parks / 3 | Final route | Cause of misses / change to try |
| --- | --- | --- | --- | --- | --- |
| | | | | | |

## Documentation

- [x] T10 Check the sign windows, validation priority and last successful pillar against the current parking rules.
