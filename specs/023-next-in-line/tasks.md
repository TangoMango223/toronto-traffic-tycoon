# 023 · Who’s next?

[Spec](spec.md) · [Guide](../../README.md#coffee-rush)

- [x] T01 Build the batch race and marked pickup rail.
- [x] T02 Carry the regular to the 504, add sprint, spills and boarding deadlines.
- [x] T03 Draw cues, connect keyboard and touch and document the four levels.
- [x] T04 Check seeded routes, mistakes, controls and local play.

## Playtest evidence

- [Simulation](../../tests/coffee-rush.test.cjs) covers 250 seeds per difficulty, five visits per seed, both rail directions, all three catch positions, wrong grabs, missed catches, skid turns, spills, boarding and the balance finale. Easy and Medium deliberately recover a missed cup. Each route uses the shortest clock from visit two onward.
- [Browser checks](../../tests/browser/king-street.spec.cjs) cover keyboard, touch, a 568 × 250 landscape viewport, pause, offline play and scores. The [Android test](../../tests/browser/android.spec.cjs) holds Sprint while swiping with another finger. Mobile checks use emulation.
- Play code 900006 on Hard for the last slot on the left, a contested right batch next visit and riders leaving the left door on visit three. Physical-device feel and timing are open for feedback.

### Hard timing comparison

A local simulation played seeds 900000 through 900099 for up to 15 visits each, stopping when lives ran out. It advanced six physics steps per 60 Hz frame and tapped movement every 200 ms. These results measure scripted routes. Human timing will differ.

| Route | Wins / attempts | Perfect 15-visit shifts |
| --- | --- | --- |
| Always left, try both rail ends repeatedly, walk right and switch if blocked | 262 / 562 | 0 / 100 |
| Choose by cutoff, catch at the first slot, walk to the longer-opening door | 1,470 / 1,500 | 73 / 100 |
| Same choices, hold sprint through turns | 1,345 / 1,447 | 38 / 100 |

The walking script used exact timing and won all 500 opening visits. Check whether the first visits need more pressure after players learn to read the rail.
