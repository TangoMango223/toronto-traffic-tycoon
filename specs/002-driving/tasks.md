# Tasks · 002

[Spec](spec.md) · [Plan](plan.md) · [Play offline](../../toronto-traffic-tycoon.html)

## Driving and full-day economy

- [x] D01 Record feedback and check existing rules in `js/drive.js`.
- [x] D02 Record the original driving sketches and [driving specification](spec.md).
- [ ] D03 Review the round-only failure rule, traffic difficulty and joke pacing with the player.
- [x] T01 [US1] Track three impacts and implement finish rules.
- [x] T02 [US2] Tune speed loss and acceleration recovery by obstacle.
- [x] T03 [US3] Generate varied routes and verify each is traversable.
- [x] T04 [US4] Write reaction pools and prioritize feedback.
- [x] T05 Verify the driving HUD, touch layout, receipts and replay.
- [x] T06 Record a [focused 401 playtest](spec.md#standalone-401-playtest--dec-25) covering sign readability, reaction times and recovery.
- [x] T07 [US5] Overhead sign-confusion gantries: target exit, look-alike panels, gore-point split, wrong-exit scenic tour.
- [ ] T08 [US6] Finish landmark art. Message signs, location names, radio intros, neighbourhood commentary and receipt lines are playable.
- [x] T09 [US7] Honk mechanic, traffic personalities, near-miss/drafting rewards, visible damage and limp mode.
- [x] T10 [US8] Variable lane count (2–5) with single-lane squeezes, HOV and exit-only signs.
- [ ] T11 [US9] Proposed handling and hazards beyond the [current looks](../005-commute-themes/spec.md) for winter storm, spring, concert/event season, night drive (palette + hazards + handling + jokes).
- [x] T12 [US10] Gas system: price-watch fork, Costco queue, pump micro-prompts, lying range estimate.
- [x] T13 [US11] First playable economy with starting wallet tiers, earnings/payday/rent, dynamic prices, insufficient-funds lockouts, credit-card debt, insurance premiums, between-day upgrades, bank-statement receipt.
- [x] T20 [US11] Preserve saved upgrades and earnings across tabs and show when Garage changes last only until reload.
- [x] T19 [US4, US11] Confirm the 407 outcome and show the cash, debt and premium for both insurance choices.
- [x] T21 [US3, US7, US11] Integrate [011](../011-highway-chaos/tasks.md) driving progression and optional 407 games.
- [x] T22 [US3, US7, US8] Extend each drive, vary traffic across 2–7 lanes and keep driver labels off.
- [x] T23 [US5] Draw real Toronto exits and one of three surprise exit challenges.
- [x] T24 [US3] Extend the 450 m playtest to 750 m with traffic across the full drive.
- [x] T25 [US5] Guarantee a random boss at the third standalone exit and keep it on replay.
- [x] T26 [US8] Add rare eight- and nine-lane roads. Verified the gantries in Chromium at 400, 1024 and 1280 px and a clean eight-lane crossing from the far left on seed `501221`.
- [ ] T27 (codex, in progress) [US5, US8] Replace the separate exit challenge with five highway events, the Ontario lane joke and an in-traffic exit.
- [x] T16 [US3, US7] Make 401 traffic harder and less predictable while keeping a clean route for every code.
- [x] T17 [US1, US10, US11] Trim 401 cards, pump prompts and Garage copy.
- [x] T18 [US10] Add standalone Gas Run, separate modes from replay codes and make gas skips deliberate.

## Documentation

- [x] T14 Distinguish current driving rules from planned features.
- [x] T15 Document the separate GO transfer and TTC reader charges, and the date used for pay and rent.
