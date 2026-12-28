# 020 · 6ix Hell

[Tracker](tasks.md) · [Game](../../toronto-traffic-tycoon.html) · [Difficulty](../018-difficulty/spec.md) · [Shared components](../019-mobile-motion/spec.md)

## Draft for review

Give players who have mastered Hard a faster version of the same challenge. Pick the fourth level in Settings on the title screen.

```text
DIFFICULTY
[ Easy ] [ Medium ] [ Hard ] [ ✓ 6ix Hell ]
20% less time to react than Hard.
```

Use two rows when the buttons need more space. Show selection with a check mark and a pressed state. During a pause, show the locked choice and direct players to the title screen to change it.

## Pace

Use the shared game clock for movement, hazards, actions and challenge deadlines. One game second takes 0.8 real seconds on 6ix Hell. That makes gameplay 25% faster than Hard. Keep instructions and result screens at their original pace. Freeze gameplay on pause.

| Challenge | Hard | 6ix Hell |
| --- | ---: | ---: |
| 401 Express drive limit | 33 s | 26.4 s |
| First camera flash | 3 s | 2.4 s |
| First Coffee Rush visit | 15 s | 12 s |
| Last seat on the 504 | 8.5 s | 6.8 s |

## Acceptance checks

- Keep Medium as the default. Preserve Easy, Medium and Hard timing and saved records. Remember 6ix Hell when storage is available and support session-only play otherwise.
- Use the same seed, course, targets, score rules and ETA in game seconds. Verify 500007, 500003 including POLICE, and 900006. Check that the faster clock still allows a winning route.
- Keep the choice through Daily, standalone play, replays, Next Drive and later café visits. Label results, receipts and copied cards. Keep streaks and five-stop records separate.
- Test keyboard and touch, short landscape screens, offline play and the refactored round lifecycle. Keep the 401 motion trial independent of difficulty.

## Decisions for review

- What should the fourth level be called? Christine chose **6ix Hell**.
- Should 6ix Hell give players 20% less time than Hard? Awaiting review of the pace and Settings sketch.
