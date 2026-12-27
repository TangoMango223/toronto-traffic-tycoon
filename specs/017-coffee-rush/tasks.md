# 017 · Coffee Rush tracker

[Spec](spec.md) · [Current café](../004-coffee-run/spec.md#coffee-rush-from-the-customer-side)

- [x] T01 Play the current café, compare the 401 and camera revamps and draft the Coffee Rush proposal and sketch for Christine.

## Review

- [x] T02 Record Christine’s choices on the goose, bonus and event mix in [Decisions for review](spec.md#decisions-for-review). Update the spec and tracker before implementation.

## Implementation and playtest

- [x] T03 Keep the active lineup’s Daily and standalone progression separate. Test two opening misses, visits 3, 6 and 9, the 11-second floor, 900006, replay and unchanged seeds for the other games. Preserve full-lineup Rush.
- [x] T04 Implement Office Run, Double Take and Let Them Off with independent seeded draws. Check queue switches, one $2 charge, both names, early and wrong grabs, decoy removal and warnings before contact.
- [x] T05 Test both rope openings, the back aisle, pressing into a post, held movement, collision protection and the final boarding frame. Verify the safe route at 15 seconds and seat route at 11 across 250 or more seeds, including all event pairs and irregular frames.
- [x] T06 Verify seat eligibility on the first crossing with coffee. Check early, tied and late boarding, a late order, no order, a missed ride with the ticket and all four combinations of seat and donut. Reconcile points, streak, lives, receipt, Copy Card, Daily ETA and saved records.
- [x] T07 Keep event text and jokes in the static assets. Check legibility without sound or colour, reduced motion, all looks, name changes, pause, rotation, offline play, keyboard, optional buttons and swipes on short landscape screens in Chromium and WebKit.
- [ ] T08 (codex, in progress) Play through the third visit with and without the seat. Confirm players can explain the choice, read the clock and board after losing the race. Record physical Android and Apple feedback separately. Update the player guide and release notes for the approved rules.

**T08 progress** · Played 900006 in the browser, including the +300 finish and boarding after the goose took the seat. Updated the player guide and release notes. The [offline test](../../tests/browser/last-seat.spec.cjs) covers the seat, donut, name change, pause, receipt, Copy Card and replay. The [simulation suite](../../tests/coffee-rush.test.cjs) checks 250 seeded shifts and the timing boundaries. Phone coverage used emulation. First-time player feedback and physical Android and Apple checks remain open.
