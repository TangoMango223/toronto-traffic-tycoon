# 005 · Commute themes tracker

[Spec](spec.md) · [Plan](plan.md) · [Current build](../../toronto-traffic-tycoon.html)

## Design

- [x] D01 Three looks (Retro Sunset, Night Shift, Lake Effect) with colour keys, sample lines and per-stop details. Cut to three at Christine's request, Dec 24, 2026.
- [x] D02 Daily three-look rotation, pin-versus-code fairness and picker behaviour.
- [x] D03 Christine approved the three-look implementation on December 24. Player cue checks follow the art pass.

## Implementation

- [x] T01 · US1/US3 · Night Shift and Lake Effect art across all five stops, dark outlines on Lake Effect, greyscale cue checks at 320 px and 390 px.
- [x] T02 · US2 · LOOK picker with Auto plus three choices, pin persistence, daily rotation from the code, finish-card look label. Verify a pin never changes the deal, prices or results.
- [ ] T03 · US4 · Seasonal condition playtests (arrow board, plow, ice patch, sleepy handoff) as a separate step after the art pass. Code sets the condition; preview name and effect in the ready beat.
- [x] T04 · Test offline play, pause, orientation change, reduced motion and blocked storage. Confirm Enter, R and C still launch directly.
- [x] T05 · Record tuning decisions and update the live game documentation when shipped.
- [ ] T07 (codex, in progress) · US2 · Sharpen the title screen and give LOOK a theme preview.

## Verification · December 24

Offline Chrome rendered the 15 combinations in colour and greyscale at 320 × 640, 390 × 844 and 960 × 540. Random Day 586451 produced identical tasks, timers, wallet entries and results under every pin with no input. Checked midnight rollover, replay, session fallback, reload, pause, rotation and keyboard and touch controls. Human cue recognition and deadline playtesting remain open.

The day of the month sets the daily look. Other codes use their remainder modulo three, independent of gameplay randomness. Snow stops on pause and stays still under reduced motion.

## Documentation

- [x] T06 Document the three live looks, code mapping and visual integration with parking and TTC boarding.
