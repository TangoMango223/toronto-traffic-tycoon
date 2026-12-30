# 022 · King Street tracker

[Spec](spec.md) · [Player guide](../../README.md#coffee-rush)

- [x] T01 Record the approved café, two entrances, sidewalk, boarding and balance design.
- [x] T02 Implement the five visits, Daily, traffic, catch, spill, clock, record and receipt rules.
- [x] T03 Draw the café and ride, connect touch and keyboard, check compact layouts.
- [x] T04 Verify routes, progression, timing, replay, browser controls and scoring. Update the guide and release notes.

## Local checks

- [Simulation](../../tests/coffee-rush.test.cjs) covered 250 shifts per difficulty, both tills on 250 busy visits, held keys at three frame rates, changing doors, final-frame boarding and one award per bonus.
- [Browser play](../../tests/browser/king-street.spec.cjs) covered two misses, the donut, the clear door, pause, name changes, Copy Card, the early catch, balancing and five-visit storage. The mobile checks used emulation.
- The [guide screenshot](../../docs/images/coffee-rush.png) shows 900006 on Hard after an early catch. Physical-device play and feedback on the timing remain useful follow-ups.
