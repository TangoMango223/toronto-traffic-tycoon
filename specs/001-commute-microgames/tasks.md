# Tasks · 001

[Spec](spec.md) · [Plan](plan.md) · [Checks](quickstart.md)

## Design review

- [x] D001 Record the proposed modes and five distinct player actions in `spec.md`.
- [x] D002 Document implementation options and replay constraints in `plan.md`.
- [x] D003 Record the player’s direction for a single randomized drive-thru gag in `spec.md`.
- [x] D004 Review the playable commute and propose visual feedback and replay ideas for Christine.
- [x] D005 Review the round instructions against the first action in each game.

**Status** · Playable. Cue clarity across the full route still needs a first-time playtest.

## Run and replay

- [x] T001 [US1] Schedule Toronto calendar runs in `js/course.js`.
- [x] T029 [US1] Schedule one to three 401 drives within five Daily stops. See [011](../011-highway-chaos/tasks.md).
- [x] T030 Sync the 401 goal with [002](../002-driving/spec.md).
- [x] T002 [US3] Seed and shuffle all challenges in `js/course.js`.
- [x] T003 [US1] Manage previews, play, scores and transitions in `js/game.js`.
- [x] T004 [US3] Offer both modes, code entry and per-round receipts in `js/interface.js` and `toronto-traffic-tycoon.html`.
- [x] T020 [US3] Simplify the title screen and make modes and cheat codes easy to find.
- [x] T028 [US3] Launch Union Sprint and Coffee Rush from the title with keyboard, mouse or touch.
- [x] T025 [US3] Offer every game directly and audit replay codes, lengths and results.
- [x] T026 Verify single games and Gas Run against spec 009 instruction timing.

## Five challenges

- [x] T005 [US2] Adapt driving in `js/drive.js`.
- [x] T006 [US2] Build parking in `js/parking.js`.
- [x] T007 [US2] Build the queue and single-cue drive-thru. Track the expanded deck in [004](../004-coffee-run/tasks.md).
- [x] T008 [US2] Build the camera dashboard in `js/cameras.js`.
- [x] T009 [US2] Build the original High Park crossing. [TTC Sardines](../006-ttc-sardines/tasks.md) now occupies this slot.

## Integration and playtest

- [x] T010 [US4] Connect keyboard and touch actions in `js/input.js` and `js/interface.js`.
- [x] T011 [US2] Integrate the art and scenes in `js/scene.js` and `js/streets.js`.
- [x] T012 [US1] Check dates, timeouts and repeatable results in `tests/commute.test.cjs`.
- [x] T013 [US3] Check both modes, transition timing, score card and replay in Chrome.
- [x] T014 [US4] Inspect a phone viewport, touch presses and pause.
- [x] T021 [US2] Shorten How to Play, round previews and live prompts. Check keyboard and touch cues.
- [ ] T015 [US2] Collect first-player feedback about cue clarity and pace in `quickstart.md`.
- [x] T027 [US2] Show camera cash in dollars and cents, including after a ticket.
- [x] T022 [US2, US3] Show camera readings and score components. Protect results from stray Space presses.

## Documentation

- [x] T016 Align the commute guide with the five playable rounds and replay modes.
- [x] T017 Verify the featured codes against the first stop and run length in the commute tests.
- [x] T018 Rename the game, entry file, menu and share card to Toronto Traffic Tycoon.
- [x] T019 Identify the game as a personal hobby project in the README and How to Play.
