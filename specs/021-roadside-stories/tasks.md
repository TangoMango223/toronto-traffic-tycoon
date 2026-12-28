# 021 · Roadside stories tracker

[Spec](spec.md) · [Current encounter](../013-speed-camera-hell/spec.md#police--round-three-boss)

- [x] T01 Draft the glove box sketch, branching dialogue and review questions. Check the overlap with [difficulty PR #77](https://github.com/TangoMango223/toronto-traffic-tycoon/pull/77). Documentation only.

## Implementation in PR #78

- [x] T02 Recheck the merged camera rules and timers. Record Christine’s decisions and revise the spec before coding.
- [x] T03 Write the item requests, quips, five officer variants and branching exchanges in the local dialogue asset. Review each route at the fastest pace.
- [x] T04 Build the open glove compartment and direct pulls with visible clues and per-run targets. Verify fresh pairs, replay, burial depth, either order, interrupted pulls, wrong picks and timeouts.
- [x] T05 Connect follow-ups to answers. Check every branch, timeout, smile total, award combination and Daily handoff.
- [x] T06 Update the old fixed-answer tests and check emulated phones and keyboard. Verify pause, rotation, accessibility and offline play across difficulties.
- [x] T07 Align the player guide, original encounter notes and release notes with the approved implementation.
- [x] T08 Teach the handoff before the first pull, guide both decisions on the door and verify fast taps.
- [x] T09 Drag from a pile to the bottom left to throw out or bottom right to give. Check taps, keyboard, missed drops, repeated inputs and rotation during a pull.
- [x] T10 Remove the timed pull and centering. Verify immediate drops and selection in place.
- [x] T11 Verify mobile safe areas and make every reply register on the first press after a drag.

## Local verification

- 127 Node tests, including 58 commute tests, passed. The dialogue checks cover six stories with five officers, all four replies at every question and the timeout routes.
- 103 Chromium checks, 45 Firefox and WebKit checks and both visual comparisons passed. The small-screen Android test passed 20 times across both drop targets, tap controls, rotation and a second drag from the original pile. A last-instant drop scored with 0.001 game seconds left. Offline Chromium and WebKit completed the six-pull route on 6ix Hell at 568 × 250.
- Compared with `438a5d0`, idle runs of `500003` and Daily `261226` matched at every difficulty on camera sequences, stop seeds, results, wallet entries, score and ETA. Café deals also matched on Daily.
- All 17 landscape configurations passed the glove box and three replies in Android, iPhone and iPad emulation. Tests covered 568 × 250 through 1024 × 768 and safe areas on either side. WebKit used pointer drags and touch taps.
- Phone results use emulation. For hands-on playtesting, check whether a first-time player can spot both items and complete the pulls in time. Check the short jokes at the fastest pace.
