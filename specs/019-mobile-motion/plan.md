# 019 · Measurement and implementation plan

[Spec](spec.md) · [Tracker](tasks.md) · [Game checks](../../CONTRIBUTING.md#game-checks)

## Motion sample

The sketch uses [the road projection](../../js/scene.js) and [canvas sizing](../../js/graphics.js) on Hard at revision `07b1df1`. With a 270-unit landscape view, the horizon is 125 and depth is 79.11. Sample the centre car’s road contact point at frame 0 and after each of 30 steps at 60 Hz. The opening of `500007` holds 88 km/h without input over this interval.

```text
distance ahead = 49 − (88 / 3.6) × frame / 60
projected y    = 125 + 79.11 × 32 / (32 + distance ahead)
drawing row    = round(projected y × scale) / scale
```

Count consecutive row changes at scales 1 and 2. For other levels, replace `frame / 60` with elapsed game seconds from the [shared clock](../../js/difficulty.js). The same 30 frame intervals on `500007` give these results.

| Difficulty | Game seconds in 0.5 real seconds | Distance | Whole-pixel changes | Half-pixel changes |
| --- | ---: | ---: | ---: | ---: |
| Easy | 0.3125 | 7.64 m | 4 | 6 |
| Medium (default) | 0.4 | 9.78 m | 5 | 8 |
| Hard | 0.5 | 12.22 m | 6 | 11 |

This is a projection calculation, independent of sprite size, horizontal travel and display refresh. Existing short desktop and emulated runs near 60 fps leave actual phone performance unverified.

## First implementation · visual instructions and registration

The [lineup](../../js/lineup.js) indexes the [game cards](../../js/assets/lineup.js) once. Each card supplies a control profile, a short help line and a first move computed from the current round. Daily slots stay independent of menu order. The [instruction bar](../../js/interface.js) uses the same cue for its accessible description. The road and café share an outlined arrow. The camera draws its marker in the gauge’s coordinates. The café uses its existing header so the paths remain visible.

A local comparison against `b2e00a6` (same playable sources as `07b1df1`) ran each code below and Daily `261226` on all three levels. Each pair used six simulation steps per frame at 60 Hz, then repeated with 8, 16, 36, 12 and 20 ms intervals. The drive coasted, the camera held Gas and the café held Left for the opening 60 frames. All 24 pairs matched on the initial tasks, movement sampled every ten frames, results, score breakdown, wallet and ETA.

| After 30 steady frames | 401 distance | Camera speed | Café column from 6 |
| --- | ---: | ---: | ---: |
| Easy | 7.64 m | 88.56 km/h | 4 |
| Medium | 9.78 m | 93.20 km/h | 3 |
| Hard | 12.22 m | 98.50 km/h | 2 |

The [frame sample](../../tests/browser/performance.cjs) runs independently of that comparison. On local desktop Chromium the nine five-second baseline runs averaged 60 fps each, with median intervals of 16.7 ms, p95 of 16.7–16.8 ms and no gaps over 50 ms. On the instruction branch the same nine runs averaged 60 fps each, with p95 of 16.7 ms and no gaps over 50 ms. These short samples cannot establish physical phone performance. No change to the drawing grid ships with the instruction work.

## First comparison

Start both builds from `07b1df1`, the [difficulty](../018-difficulty/spec.md) merge. The [game loop](../../js/main.js) converts elapsed time once per simulation step. Instructions and results use real time. Pause freezes play. Replay keeps the chosen level and Hard retains the original record keys. Keep the existing game clock as the only place that applies difficulty. Renderers may read game time but must never advance it, consume random draws or change collision state.

1. Run the [five-second samples](../../tests/browser/performance.cjs) for the road, needle and café. Use real animation frames for performance. Use a separate controlled clock for repeatable gameplay and drawing checks. Keep instrumentation local to the test run.
2. On the same device alternate three baseline and three candidate runs per comparison. Start from the same active frame after instructions. Record a longer run through busy traffic, a flash and the third café visit separately. Exclude deliberate pause and rotation from steady play and check the first frames after resume separately.
3. Record device, OS, browser, power mode, viewport, look, difficulty, code and build. For each run capture median and 95th percentile frame intervals, count gaps over 50 ms and note visible pauses. Compare the median of the three p95 values and inspect individual runs for outliers. Investigate repeated regressions against the baseline’s own run-to-run variation. Keep the project’s 50 ms warning even if both builds exceed it.
4. For the same projected landmark, count the longest run on one row and the size of the next jump at matching game times. Check the corresponding pixels visually. Accept a trial only if the [playtest criteria](spec.md#how-to-judge-the-change) also hold. Record a tie as inconclusive.

| Observation | First experiment | Revert if |
| --- | --- | --- |
| Frames arrive evenly but positions jump | Check how each vehicle lands on the existing grid first. Defer the proposed 2× grid while testing [one rounding change](#third-implementation--401-traffic). | Extra pixel work worsens pacing, edges blur, stripes crawl or shadows detach. |
| Long gaps coincide with expensive draws | Time scene and HUD work separately. Cache one measured source of repeated static work and invalidate it on resize and look changes. | Cached art goes stale or rebuilding it causes recurring stalls. |
| Smooth movement still feels slow | Compare the selected difficulty and distance per game second with the baseline. Bring any proposed pace change back for design review. | Treat pace tuning as a separate decision. |

Run one experiment at a time. Keep rendering changes independent of library work so reverting the trial leaves the simulation and saved data untouched.

## Shared code in small PRs

| Stage | Boundary | Proof before continuing |
| --- | --- | --- |
| Register games | Separate the [menu data](../../js/assets/lineup.js) from input listeners. Give each entry a stable ID, title, icon, tip, shortcut, code, control profile and launch rules. Keep [course generation](../../js/course.js) responsible for seeds and explicit Daily order. | Reject duplicate IDs, shortcuts and codes. Preserve the three existing cheat codes, the H shortcut and disabled-mode guards. Reordering cards never rerolls a commute. |
| Share components | Extract fitted labels, meters and accessible button regions from [the interface](../../js/interface.js) as games adopt them. Keep touch gestures and keyboard state in a shared input layer. Keep dialogue and menu text in [local assets](../../js/assets/). | Verify key focus, labels and touch bounds. Hold a pedal while steering, cancel a swipe, rotate, resume and confirm no key remains held. |
| Define a round | Document the existing `init`, `press`, `update` and drawing functions with JSDoc. Give each game a way to supply its HUD, clock policy and round outcome. Keep the [run controller](../../js/game.js) responsible for transitions and applying shared awards once. | Compare Coffee Rush in both modes, then camera rounds including POLICE, then the highway dashboard and Next Drive. Check terminal frames and retries for duplicate charges or rewards. |
| Reuse and document | Add a test fixture and contributor recipe. Share storage access only where fallback and validation agree. Keep the current offline script order visible to the [build and test loader](../../scripts/game-files.cjs). | Prove the fixture can be added and removed without altering shared game logic. Check blocked storage, older saves and the preserved five-stop lineup. |

Run the Node suites, build, browser and [visual checks](../../CONTRIBUTING.md#visual-review-and-accessibility) at each affected stage. Cover [Android](../015-mobile-playtest/spec.md), [Apple](../016-apple-landscape/spec.md), touchscreen laptops and narrow desktops, including a 568 × 250 playfield, offline launch and reduced motion. Compare seeded outcomes before and after under the same frame schedule, including irregular intervals. Keep device evidence separate from simulation results.

## Second implementation · a shared round

[Round](../../js/round.js) applies one game step and computes the result. Games can override the clock, receipt details and view. The controller owns pause, replay, stage progression and the completion award. [Signal](../../tests/browser/round.spec.cjs) demonstrates the default controls and display. Follow the [contributor recipe](../../CONTRIBUTING.md#try-a-new-game) to run it. The registration is injected only into the test page and is absent from the build.

Compared with `479d4aa`, 36 pairs matched on sampled movement, outcomes, points, wallet, streaks and ETA. Each level used the two frame schedules above with the three practice codes and Daily `261226`, plus `500017` and `261226` in the preserved lineup. This comparison pressed Right on the highway, Gas at cameras and Left elsewhere. The game build measured 153,345 bytes gzipped, including the shared code and all preserved game scripts.

## Third implementation · 401 traffic

Open the game normally for the baseline. For the trial, append `#401-motion` to the game URL and reload. Play `500007` at the same difficulty each time. The switch affects traffic in the three-game lineup and is never saved. Remove the fragment and reload to switch back.

The [drawing test](../../tests/browser/motion.spec.cjs) measures the bottom of the nearest van in the opening half-second at 60 Hz in a 568 × 250 viewport. Rounding the top and height separately sometimes moves the van two rows at once. The [trial](../../js/scene.js) rounds the road contact point once and draws the van up from there. This matches the whole-pixel projection above without increasing the canvas size.

| Difficulty | Longest stay on a row (frames) | Row changes | Largest jump (rows) |
| --- | ---: | ---: | ---: |
| Easy | 18 → 10 | 2 → 4 | 2 → 1 |
| Medium | 13 → 8 | 4 → 5 | 1 → 1 |
| Hard | 11 → 6 | 5 → 6 | 2 → 1 |

The arrows compare baseline with trial. Offline, coasting to the results screen gave identical distances, scores, outcomes, receipts and minutes within each pair. Checks covered all three looks, sharp pixel edges, reduced motion, steering with Gas held, rotation and resume.

Run the [timing comparison](../../tests/browser/performance.cjs) from `tests/browser` after installing the browser test dependencies.

```sh
node build.cjs
COMPARE_401=1 ./node_modules/.bin/playwright test -c extended.config.cjs --project rendering --workers=1 --repeat-each=3
```

Desktop Chromium emulated a landscape Galaxy S24 at 568 × 250 with device scale 1. All 18 five-second runs averaged 60.0 fps, with median frame intervals of 16.7 ms, p95 of 16.7–16.8 ms and no gaps over 50 ms. Timing was effectively tied. Keep the regular view as the default while [physical phone comparisons](tasks.md#motion-trial) remain open.
