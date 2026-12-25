# 011 · Highway chaos tracker

[Spec](spec.md) · [Commute](../001-commute-microgames/spec.md) · [Driving](../002-driving/spec.md) · [Game](../../toronto-traffic-tycoon.html)

## Design and road cues

- [x] T01 Write the Daily Commute progression, 407 rules and acceptance checks for review.
- [x] T02 Remove floating traffic labels. Check blinkers, brake lights, hazards, cargo and lane warnings in the playable game. Checked replay `500007` in Chromium, including the cut-in at 190 m.

## Implementation

- [ ] T03 (codex, in progress) Build seeded one-, two- and three-drive Daily schedules in Course. Preserve unrelated seeds, five results, featured codes, replay and the TTC finale.
- [ ] T04 (codex, in progress) Add the gentle opener, the two later drives and the incident deck. Validate moving collisions, signs, brake windows, lane changes and reachable free routes.
- [ ] T05 (codex, in progress) Carry fuel, damage, claims, score and the shared wallet across drives. Exercise a missing Parking stop, repeat failures and end-of-day accounting.
- [ ] T06 (codex, in progress) Build a deliberate 407 split, free fallback and visible transition onto a playable road. Verify charge, credit, refund, timing and rejoin exactly once.
- [ ] T07 (codex, in progress) Implement Green Wave, Cruise Control, Last Exit to Markham and The Entire Highway Is Yours with keyboard and touchscreen controls. Tune the gentle variants.
- [ ] T08 (codex, in progress) Check 1,000 seeded routes, idle timing, pause and resume, restart, five-stop receipts and records. Record replay examples and playtest feedback.
- [ ] T09 (codex, in progress) Update the player guide and affected commute and driving specs with verified rules and codes when released.
