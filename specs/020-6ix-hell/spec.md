# 020 · Difficulty and 6ix Hell

[Tracker](tasks.md) · [Game](../../toronto-traffic-tycoon.html) · [Original difficulty](../018-difficulty/spec.md) · [Shared components](../019-mobile-motion/spec.md)

## Four ways to commute

Choose a level from Settings on the title screen. Medium remains the default. Each level sets a shared pace and changes how much room players have for mistakes, which hints they get and how many hazards they face. This replaces the speed-only tuning in spec 018.

```text
DIFFICULTY
[ Easy ] [ Medium ] [ Hard ] [ ✓ 6ix Hell ]
110% speed · 2 hearts · 2 café lives
```

Wrap into two rows when space is tight. Keep keyboard focus, pressed states and touch targets. Show the locked choice during pause. Use the original instruction and result timing. Preserve existing settings, records and the original Hard save keys.

| Rule | Easy | Medium | Hard | 6ix Hell |
| --- | --- | --- | --- | --- |
| Gameplay speed | 75% | 90% | 100% | 110% |
| 401 hearts | 5 | 4 | 3 | 2 |
| Traffic | Light | Moderate | Original | Heavy |
| Cut-ins | 1–2 | 3–4 | 5–8 | 9–11 |
| Exit warnings | 160 m | 130 m | 100 m | 75 m |
| Road events | 1–2 | 2–3 | 2–4 | 4–6, may overlap |
| Camera range on each side | +4 km/h | +2 km/h | Original | −1 km/h |
| Photos required | 50% | 65% | 75% | 90% |
| Special photos per round | 0 / 0 / 0 | 0 / 0 / 1 | 0 / 1 / 2 | 1 / 2 / 3 |
| Police answers | 8 s | 6 s | 5 s | 4 s |
| Standalone café lives | 5 | 4 | 3 | 2 |
| Café traffic | Sparse | Moderate | Original | Packed |
| Queue guidance | Explicit | Subtle | Original | Minimal |
| Café events | 25% chance of one | 60% chance of one | Original | Two per visit |
| Goose deadline | 10 s | 9.25 s | 8.5 s | 8 s |

These are starting values for playtesting. Easy and Medium skip events on the first standalone café visit. Camera adjustments apply to both edges of Hard’s target range for each round. Traffic density changes only where the generator can protect the planned route and moving hazards.

## Rules and checks

- Apply the shared speed once. Keep game-specific rules in the three active games. New games inherit the shared pace and can add their own tuning. Leave the motion trial independent.
- Keep Hard as the reference for the same inputs and seeds. Each code and level must replay consistently. Keep the same daily stop order and score rules. Label results, receipts and copied cards. Keep records separate and support session-only play.
- Show the minimum whole number of photos needed, rounding up over the full course. Keep every speed reachable and allow time for the special condition before a flash.
- Verify safe highway routes, exit warnings, collision recovery, camera and police timing, café paths and the optional bonuses. Test 500007, 500003 and 900006 plus generated courses. Keep an achievable route to the 504 even after the goose wins.
- Check keyboard, touch, offline and short landscape layouts, including larger heart counts, longer level names, pause, replay and Next Drive.

## Decisions for review

- Which name? Christine chose **6ix Hell**.
- Which design? Christine approved the four-level overhaul with game-specific rules and a smaller speed difference. This replaces the earlier proposal of 20% less reaction time on 6ix Hell. Keep Hard unchanged. Tune the values through playtesting.
