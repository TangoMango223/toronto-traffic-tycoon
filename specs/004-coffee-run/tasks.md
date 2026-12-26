# Tasks · 004

[Spec](spec.md) · [Plan](plan.md)

**Playable · tuning open.** The [acceptance scenarios](spec.md#acceptance-checks) describe the full checks. The automated evidence below comes from [commute.test.cjs](../../tests/commute.test.cjs).

## Verified

- [x] T02 [US2, US11] Clear and replay 1,000 Quick Coffee codes with uneven frame intervals. Cover 20 standard challenges, five special events, six variations and seven possible prizes.
- [x] T03 [US2] Confirm all three Exact Change totals have a unique pair. Verify a stationary tray, a single receipt sidestep and continuous reverse each fail.
- [x] T04 [US3, US5] Check 18%, 900% and No Tip charges. Test inactivity on all 25 cards, including the cold coffee penalty and Mobile Order fallback.
- [x] T05 [US6] Apply Highway Miracle before and after the toll and expire unused credit.
- [x] T06 [US9] Check the original drive-thru Rush shifts, life loss, special visits, no consecutive repeats, replay and isolation from garage finances.
- [x] T07 [US1, US10] Inspect Greg and the challenge layouts in Chrome on desktop and at 320 and 390 px. Exercise No Tip via keyboard and emulated touch.
- [x] T13 [US1, US9] Reduce repeated cues and show one coffee outcome at a time.
- [x] T15 [US2, US11] Accept continuous holds through READY and verify tap, release and pause behaviour.

- [x] T16 [US2, US5] Separate the coin puzzle from the $2 drink price and reconcile receipt points with the visit result.
- [x] T17 [US9] Preserve the café streak across Replay and New Run if saving fails. Verify storage recovery and reload.

- [x] T20 [US9] Connect Pick a Line, Pickup Scramble and Get Out. Test both routes across 250 seeds at 11 seconds, replay, chatter, pause, failed grabs and last-frame boarding. [Chromium](../../tests/browser/cafe.spec.cjs) catches the 504 with keyboard and emulated laptop touch.

- [ ] T21 (codex, in progress) [US9] Add John Smith and Jane Smith to Settings and use the selected first name throughout Coffee Rush. Verify the default, saved choice and all three pickup cues.

## Open playtests

- [ ] T08 [US1, US10] Try Greg’s manager and big-tip reactions. Confirm the badge, expressions and controls stay clear on a physical phone.
- [ ] T09 [US2, US11] Ask a first-time player to name each action and explain a miss. Record their hardest cue and preferred replay. Check the watch period, paused holds and deadline reactions.
- [ ] T10 [US3–US7] Compare deliberate mistakes and wins against each receipt. Check the coffee cap, an empty cup, individual prizes and full-commute earnings.
- [ ] T11 [US9] Reload the browser to verify the saved Rush record and check the fastest shift for readability.

## Documentation

- [x] T01 Document the playable Coffee Run and Coffee Rush rules and verification.
- [x] T12 Confirm that the featured Card Declined code starts one visit and document how Rush replay differs.
- [x] T14 [US1, US2, US10] Review the current game in Chromium on desktop and at 320 and 390 px with emulated touch. Document [Greg’s redesign and clearer prompts](spec.md#proposal-for-review--greg-and-the-drive-thru-prompts) for Christine’s review.
- [x] T18 [US1, US9] Draft the [customer-side Coffee Rush proposal](spec.md#coffee-rush-from-the-customer-side) with two café concepts and options for Greg. Christine selected the combined visit for playtesting.
- [x] T19 [US9] Revise [Pickup Scramble](spec.md#pickup-scramble) and its concept art to use name calls, in-game notifications and randomized Toronto customer chatter.
