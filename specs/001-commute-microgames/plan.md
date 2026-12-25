# Implementation plan · 001

[Feature specification](spec.md) · [Project principles](../../.specify/memory/constitution.md) · [Task status](tasks.md)

**Playable.** The [five rounds](spec.md#us2--five-different-reflexes--p1) share a schedule and receipt. Practice modes reuse their mechanics.

## Approach

Keep the offline JavaScript and Canvas runtime. Load each game as a deferred script before `course.js`. Register the five definitions in daily order. The selected mode changes the schedule and seed. Each scene owns its mechanics, input labels and art. The shared game loop owns timing, results and transitions.

## Decisions and tradeoffs

- Daily means a Toronto calendar challenge. Use numeric YYMMDD modulo 500000. Random Day uses 500000–899999. Coffee Run uses 900000–999999. Single-game practice keeps the selected game and its seed for Replay. Coffee Rush keeps its streak mode. Hide codes that would launch a different mode. Codes refer to the current version's roster.
- Seed each round separately before shuffling. Skill in the first game cannot alter the next parking layout. Fisher-Yates shuffles the playlist, rotating an unchanged result.
- Full commutes use a two-second preview, active play and a 1.65-second result. [Coffee Rush](../004-coffee-run/plan.md) shortens the transitions. All five run even if coffee runs out. This gives every new mechanic a chance to be playtested.
- Keyboard and touch share discrete presses and held states. A key repeat cannot complete an order. Timers and simulation stop on pause.
- Retain the existing perspective road and use a shared pixel-art canvas for the alternate views. Put each scene's main action inside the central area visible in portrait.
- Keep the active run in memory. Browser storage holds the garage, insurance renewal, Rush record and [look preference](../005-commute-themes/spec.md). Daily runs use a stock car. A code reproduces the challenges within a release. Balances can differ with purchases and player choices.

## Data and extension contract

A run carries the selected seed, playlist, stage index, current phase, remaining time, task data, score, streak, minutes, costs, coffee and results. Each result has a name, hits, available attempts, pass flag and round bonus.

Each round supplies `init` and `update`. The shared loop handles the clock except in Driving and Coffee Run, which manage their own deadlines. Parking needs a release event as well as a press. Driving evaluates the finish and remaining hearts. The other rounds compare successes with the round goal. [Coffee Run](../004-coffee-run/spec.md) applies its own penalties once. [Parking](../003-parking/spec.md) can add a pillar recall before the receipt.

To extend the roster, load the definition before `course.js`, register it, verify both input paths and check the longer results list in portrait. Keep the current five-game schedule until expansion is approved.

## Checks

Verify the offline entry point in Chrome, exercise seeded runs with the same and different codes, compare the two sides of Toronto midnight, and test success, failure, pause and replay. Inspect desktop and touch layouts at the five gameplay cuts. [Playtest procedure](quickstart.md).
