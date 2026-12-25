# TTC Sardines · Review tracker

[Spec](spec.md) · [Plan](plan.md)

## Concept review

- [x] D01 Describe the proposed High Park replacement, controls, crowd and results.
- [x] D02 Map the fifth-slot change, replay rules and scoring to the current runtime.
- [x] D03 Verify the walkthrough against the example board and check its local links.
- [ ] D04 Collect first-player feedback on the two-square goal, rotation and moving backpack.

## Implementation

- [x] T01 [US1] Implement movement, turning, keyboard and touch input, preview, pause and last call.
- [x] T02 [US2] Author station layouts, test their routes and reproduce them by code.
- [x] T03 [US2] Draw the train, crowd, blocked-move reaction and bag warnings in the shared scene.
- [x] T04 [US3] Resolve a single outcome and check the receipt, delay, coffee and bonus.
- [x] T05 Replace Crossing in the roster, HTML and test harness. Verify five rounds in both full modes and unchanged shortcuts.
- [x] T06 Run gameplay tests and playtest desktop and portrait touch layouts, including interrupted play.
- [x] T07 [US1] Ghost outline for the bag's next square and counterclockwise turn (Shift+Space / second touch pad).
- [x] T08 [US2] Extra rider types (manspreader, seat sleeper, hockey bag, Pearson family, Greg, goose cameo) and station events (Eglinton Crosstown, signal problems).
- [x] T09 [US4] Presto tap beat, seat-opens perfect bonus, solver acceptance checks across 1,000 codes.
- [x] T10 Record tuning decisions and update the live game documentation when shipped.

- [ ] T11 Compare 9, 10 and 12 seconds with first-time players before shortening the clock.
- [x] T12 Show the four special commute codes on the title screen and verify each shortcut.
- [x] T14 Group the featured shortcuts with manual entry and verify each launch.
- [ ] T15 (codex, in progress) Separate all single games from the replay menu and audit example codes.

## Verification · December 24

**Game Modes and Cheat Codes** · All five modes launched in Chrome. Each of the five featured buttons, including Union Sprint, matched manual entry for code, first challenge and round count. Checked mouse at 960 × 540, keyboard at 760 × 660 and emulated touch at 320 × 640 and 640 × 320. Both menus fit without scrolling at 11 viewport sizes, including 480 × 320. All 43 tests passed.

The original title shortcuts passed all four launches with touch at 320 × 640, mouse at 960 × 540 and keyboard at 760 × 660 in Chrome. All 30 tests passed, including a check of the advertised first challenge and run length for each code.

The six boarding checks passed with `node --test tests/sardines.test.cjs`. The solver covered 14 layouts over 1,000 codes and needed at most 3.75 seconds with a quarter second per action. Keep 12 seconds for first-time players. Chrome checks covered a keyboard win, a 320 × 640 touch win after losing focus and resuming, a landscape Presto tap and the last-call display.

## Documentation

- [x] T13 Check reader timing, the Bloor seat bonus and the handoff to pillar recall against the live round.
