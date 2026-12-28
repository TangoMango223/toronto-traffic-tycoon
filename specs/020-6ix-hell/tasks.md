# 020 · Difficulty and 6ix Hell tracker

[Spec](spec.md) · [Game](../../toronto-traffic-tycoon.html)

- [x] T01 Sketch the menu and record Christine’s four-level design.
- [x] T02 Extend profiles, clock and Settings. Preserve the default, locks and saves.
- [x] T03 Tune 401 traffic, hearts, warning distances, cut-ins and events.
- [x] T04 Tune camera ranges, special photos, pass totals and police timing.
- [x] T05 Tune café lives, crowds, hints, events and the goose.
- [x] T06 Test seeds, winning paths, Hard compatibility, replay, records and offline keyboard and touch layouts.
- [x] T07 Update the guide and release notes and run the game checks.

## Local verification

- All 123 Node tests, 102 Chromium tests and 44 Firefox and WebKit tests passed. The build, lint and documentation checks passed.
- Compared Hard against develop at `42867ea` for 300 seeds. Roads, photos and the first three café deals matched.
- Drove 100 roads per level without impacts, cleared the photo courses with the pedals and caught the 504 both before and after the goose. Code `900006` allowed both bonuses on every level.
- Checked Settings and gameplay at 568 × 250 and opened all three practice codes offline on 6ix Hell.
