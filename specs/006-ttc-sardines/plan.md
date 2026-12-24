# Implementation plan · 006

[Spec](spec.md) · [Tasks](tasks.md) · [Play offline](../../toronto-traffic-tycoon.html)

**Playable integration.** The [boarding rules](../../js/sardines.js) select six station boards and one shuttle board, each with a mirrored version. The example below is an earlier sketch. Use code `500005` for live boarding or `500006` to test the reader.

## One board, two occupied cells

Use a 7 × 7 board with rows A–G from top to bottom and columns 1–7 from left to right. A–D are inside the train, E is the threshold and F–G are platform. Store the commuter's cell and the bag direction. Derive the bag cell by adding the direction vector. Test only the two destination cells for each atomic move. A turn checks its landing cell, with no diagonal collision test. Accept either ordering of the target pair.

The sketch uses this example. A dot is floor, # is train body, R is a rider, O is a pole, X is the retractable bag, T is target, P is player and B is their bag.

```
  1234567
A RRRRRRR
B RROTT.R
C RRRR.RR
D RRRRX.R
E ##RR.##
F ...PB..
G .......
```

| Walkthrough | Input since previous frame | Commuter | Bag | Active time |
| --- | --- | --- | --- | --- |
| Platform | Start | F4 | F5 | 0.0 s |
| Doorway | Right, Turn, Up | E5 | F5 | 1.2 s |
| Aisle | Wait for X to retract at 1.5 s, Up, Up | C5 | D5 | 2.5 s |
| One square short | Up | B5 | C5 | 3.0 s |
| Boarded | Turn | B5 | B4 | 3.5 s |

## Replay and fairness

- Start with hand-authored boards. Select a validated layout and cosmetic variants using the round's existing random source at init. Keep the crowd clock relative to active time. Avoid frame-based randomness.
- Check each board offline with a breadth-first search over cell, direction, elapsed quarter-seconds and pack deferral state. Allow one move, turn or wait per step. Require a route within 9 seconds, leaving 3 seconds of margin. Verify with the actual runtime too. Validate both orientations with clockwise and counterclockwise turns. Signal problems pause only the door clock for 0.8 seconds at 3 and 7 seconds of active time.
- Evaluate the pack at the start of each interval. At a shared timestamp update occupancy first, process the player's move, test for a fit, then resolve timeout. A warning outline never blocks. Latch the outcome once. Pause and lost focus must leave the board and remaining time unchanged.

## Runtime integration

1. The classic deferred `js/sardines.js` defines `Sardines` with six controls. The HTML and `js/course.js` load it in place of the crossing. Preserve the existing seed ranges, shuffle and shortcuts. Replays are consistent within the release. Keep the goose sprite available for other scenes.
2. Use `press` for discrete actions, `update` for crowd timing and timeout, and `draw` through `js/streets.js`. Fit seven rows at 18 logical pixels each in the central 240 × 140 area. Draw the countdown above the board in `js/sardines-hud.js` and the crowd in `js/sardines-scene.js`. Check the TURN label on portrait touch pads.
3. Set goal and total to 1. On a fit call `actions.hit` once and end the event. On timeout call `actions.miss` once with zero fee and five coffee spilled. The existing miss adds two minutes and the failed round adds four. Use `Wallet.note` with zero extra minutes for the caption. Keep the current non-driving fuel burn and score calculation. Let the result overlay choose the appropriate failure line from the latched outcome.
4. Replace the crossing entry, export and scripted response in `tests/commute.test.cjs`. Cover each board, focus loss, repeated keydown, deadline ties, idle runs, replay and the end-of-day statement. Run `node --test tests/*.test.cjs`. Check both a local HTML launch and a portrait touch layout.
5. At release update the README, current roster documentation and playtest instructions together. Keep earlier design records identifiable as historical drafts.
