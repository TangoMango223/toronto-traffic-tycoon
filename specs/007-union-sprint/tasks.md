# 007 · Union Sprint tracker

[Spec](spec.md) · [Current build](../../toronto-traffic-tycoon.html)

## Design

- [x] D01 Concept approved by Christine, Dec 24, 2026: platform reveal, concourse obstacles, Presto gate, stairs, door philosopher.
- [ ] D02 Christine decides: Daily Commute slot, grid vs free movement, miss penalty.
- [x] D03 Record the approved Union Station expansion and its acceptance checks, December 24, 2026.

## Implementation after review

- [x] T01 · US1 · Concourse scene, departure board, seeded platform reveal, four doors, countdown and win/miss outcomes.
- [x] T02 · US2 · Obstacle crowd: suitcase dragger, stair stopper, coffee carrier, counterflow, tour group, busker, Greg.
- [x] T03 · US3 · Presto gate variant, staircase climb, door philosopher variant, window-seat bonus.
- [x] T04 · US4 · Random Day integration, receipt lines, spec 005 theme pass (Night Shift, Lake Effect slush).
- [ ] T05 (codex, in progress) · Solver acceptance across 1,000 codes; countdown tuning at 15/20/25 seconds; offline/pause checks. Solver, idle comparisons and offline keyboard and touch runs passed. Awaiting first-time player feedback on the 15-second trial.
- [x] T06 · Record tuning decisions and update the live game documentation when shipped.
- [x] T07 · US5 · Add a food counter with prices, waits, pickup effects, interruptions and paid walkaways. Check the receipt against the order.
- [x] T08 · US6 · Track payment, reload, autoload, faulty readers and forgotten taps. Resolve the two-second pocket search without changing the boarding outcome.
- [ ] T09 · US1, US7 · Build six layouts and ten station events. Test the persistent ticket and a recoverable route from the previous platform after each change.
- [ ] T10 (codex, in progress) · US2, US3 · Add commuter personalities, final-call animation, separate wrong-door and wrong-train outcomes, and time-based seat rewards. Boarding, seat rewards, the core crowd, a fan and a sprinter are playable. More commuter types and their tells remain.
- [ ] T11 (codex, in progress) · US4 · Reconcile the incident report and wallet. Check idle duration, featured codes and the approved transit rotation before release. The receipt and five-stop Random Day are tested. Daily scheduling and reroute reporting remain open.

## Standalone mode and achievements

- [ ] T12 · US8 · Build the ten Union Rush tiers, three-life limit, best streak and isolated finances.
- [ ] T13 · US9 · Verify all ten achievement triggers, cumulative progress and one award per qualifying outcome.
