# 011 · Highway chaos tracker

[Spec](spec.md) · [Commute](../001-commute-microgames/spec.md) · [Driving](../002-driving/spec.md) · [Game](../../toronto-traffic-tycoon.html)

## Design and road cues

- [x] T01 Write the Daily Commute progression, 407 rules and acceptance checks for review.
- [x] T02 Remove floating traffic labels. Check blinkers, brake lights, hazards, cargo and lane warnings in the playable game. Checked replay `500007` in Chromium, including the cut-in at 190 m.

## Implementation

- [x] T03 Build seeded one-, two- and three-drive Daily schedules in Course. Preserve unrelated seeds, five results, featured codes, replay and the TTC finale.
- [x] T04 Add the gentle opener, the two later drives and the incident deck. Validate moving collisions, signs, brake windows, lane changes and reachable free routes.
- [x] T05 Carry fuel, damage, claims, score and the shared wallet across drives. Exercise a missing Parking stop, repeat failures and end-of-day accounting.
- [x] T06 Build a deliberate 407 split, free fallback and visible transition onto a playable road. Verify charge, credit, refund, timing and rejoin exactly once.
- [x] T07 Implement Green Wave, Cruise Control, Last Exit to Markham and The Entire Highway Is Yours with keyboard and touchscreen controls. Tune the gentle variants.
- [x] T08 Check 1,000 seeded routes, idle timing, pause and resume, restart, five-stop receipts and records. Record replay examples and playtest feedback.
- [x] T09 Update the player guide and affected commute and driving specs with verified rules and codes.
- [x] T10 Use the same unpredictable road draw on every Daily drive. Preserve schedules, fuel accounting and 407 games.
- [x] T11 Check the wider road draw across drive positions and replays. Among 1,000 opening drives, 50 peaked at eight lanes, 10 widened from eight to nine and 9 narrowed from nine to eight.

- [x] T12 Verify two to four events per drive, warnings, replays and reachable paths. Checked 1,000 standalone replays and 1,000 full-speed routes. In Chromium, `500076` combined construction and high beams before the ambulance.

## Playtest notes

[Replay codes](spec.md#playtest-codes) reproduce the drive counts and all four 407 games. The [route tests](../../tests/highway-chaos.test.cjs) drive 1,000 codes without paying and exercise both outcomes of each bonus. Chromium keyboard runs reached all four games. On an emulated touchscreen laptop, `261224` reached Markham with three hearts, one $39 charge, 12 minutes saved and 150 bonus points. The gate and horn counters now show all three chances and the two-hit goal.
