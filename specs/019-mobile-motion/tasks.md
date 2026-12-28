# 019 · Mobile motion and shared game components tracker

[Draft spec](spec.md) · [Plan](plan.md)

- [x] T01 Draft the motion comparison, architecture sketch and staged plan for Christine’s review.
- [ ] T02 (codex, in progress) Record Christine’s decisions on the first trial and library scope in the [spec](spec.md#decisions-for-review) before implementation.

**Baseline verified** · [Difficulty](../018-difficulty/spec.md) landed in `07b1df1`. Recalculated the [motion sample](plan.md#motion-sample) on all three levels using the merged clock.

## Motion trial

- [ ] T03 (codex, in progress) Capture comparable timing and movement samples on 500007, 500003 and 900006. Check Medium, Hard and Easy separately. Compare seeded outcomes under matching inputs and frame schedules.
- [ ] T04 Choose one 401 experiment from the evidence. Check motion, sharp edges, reduced motion, touch alignment, pause and resume. Keep the baseline available for comparison.
- [ ] T05 Compare on a physical iPhone in Safari. Record pacing, any hitch and the player’s preference. Repeat in both landscape directions.
- [ ] T06 Repeat on a physical Android phone in Chrome. Record browser and fullscreen results separately. Keep missing device evidence open.
- [ ] T07 Record the decision to retain, revise or revert the trial. Review any wider rollout with Christine.

## Shared components

- [ ] T08 (codex, in progress) Register the current games and test all entry points, collisions between codes and shortcuts, Daily seed order and disabled games.
- [ ] T09 (codex, in progress) Extract shared drawing and input components with two real consumers. Check keyboard focus, touch targets, held controls, rotation and offline use.
- [ ] T10 Document the round interface and migrate Coffee Rush. Verify Daily and standalone progression, receipts, bonuses, records and replay.
- [ ] T11 Prove reuse in Speed Camera Hell and 401 Express. Preserve encounter clocks, scoring and full-lineup play. Check storage failures and existing saves.
- [ ] T12 Add and remove a test-only game following the contributor guide. Verify both lineups, browser coverage, build size and visual comparisons.

## First-time players

- [ ] T13 (codex, in progress) Sketch shorter, visual instructions for the three games and build a shared example card for landscape touch and keyboard play.
- [ ] T14 Observe first-time players on phones and record where they hesitate before expanding the cues.
