# 013 · POLICE encounter implementation plan

**Draft for review** · [Player experience and sketch](spec.md#police--round-three-boss-proposal) · [Decisions](spec.md#police) · [Tracker](tasks.md)

## 1 · Preserve the camera game

Guarantee three rounds in standalone, preserving the random draw for Daily and the fixed photo sequence for code `500003`. In [cameras.js](../../js/cameras.js), record the final photo and then enter the encounter once for an eligible run. Stop reading the photo array while the encounter owns the controls. Return completion to [game.js](../../js/game.js) only after the verdict. Keep the final photo count, goal and remaining camera time intact.

Derive a separate random stream from the camera seed. Preselect the glove box, officer, three distinct questions and shuffled replies before the encounter. Keep the café seed independent. Replaying the same inputs must produce the same outcome at different frame rates.

## 2 · Build the three scenes

- Draw the cruiser in the mirror, a striped shoulder and the projected stop marker. Calibrate the starting speed, braking distance and bay width together. Test both edges, stopping short, overshooting and never braking.
- Give every glove-box layout two distinct documents and four different distractions. Check all six positions, picking in either order, repeats, wrong picks and timeout.
- Write at least five questions. For each officer and question, supply four short replies, the reaction to each, and the smile values. Check every combination for a sincere option, one favourite, unique choices and a reachable three-smile goal. Keep the joke readable on a narrow desktop.

Use classic deferred scripts if the scene or dialogue needs its own file. Keep the offline entry point working. Route the new scenes before the normal camera dial and scoreboard in [interface.js](../../js/interface.js). Use the existing [input handling](../../js/input.js) and touch controls. Clear held inputs between scenes and questions. Pause freezes timers, response text and selections. Follow [instruction timing](../009-instruction-timing/spec.md) for the initial preview and show each new action before starting its timer.

## 3 · Settle once

Record three booleans for the stop, documents and conversation. Settle the agreed outcome once through the existing score and [wallet](../../js/wallet.js). Keep it separate from photo hits, streaks and the normal stop bonus. Exclude instructions and reaction text from elapsed driving time. Include a single labelled receipt line and keep Daily at three stops. The temporary wallet must leave saved progress alone.

## 4 · Verify and playtest

1. Check that standalone seeds which previously drew one or two rounds now reach the boss. Exercise all three Daily lengths, all hits, all misses, both lineup flags, restart and replay. Verify exactly one encounter on qualifying runs and no change to the original four-photo replay.
2. Test each outcome, a timeout in every phase, boundary inputs and held keys across transitions. Verify that the outcome never posts twice, including after pause.
3. Extend the [browser tests](../../tests/browser/focus.spec.cjs) through the encounter. Keep the twelve-clear drive on `500003`, check the receipt, then replay. Allow time for an idle Daily to reach Coffee Rush. Test keyboard, touchscreen laptop, narrow desktop, reduced motion, offline play and the mobile notice.
4. Run the commute suite, full Node suite, build and Chromium checks. Give Christine a local playtest to judge the stopping window, time to read four answers and whether the jokes land even on a miss.
