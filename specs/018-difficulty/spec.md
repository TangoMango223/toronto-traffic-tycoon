# 018 · Difficulty

[Tasks](tasks.md) · [Game](../../toronto-traffic-tycoon.html) · [Instruction time](../009-instruction-timing/spec.md)

## Player goal

Players who need more time to react can learn the same commute as experienced players. Experienced players can keep their familiar timing.

## Proposed Settings menu

```text
SETTINGS                              DONE

DIFFICULTY
[ Easy ]   [ ✓ Medium ]   [ Hard ]
25% more time to react.

INSTRUCTION TIME
[ 2s ] [ 5s ] [ 10s ] [ 15s ] [ 30s ] [ Wait for me ]
```

| Level | Time to react | Real time for a 15-second café visit |
| --- | --- | --- |
| Easy | 60% extra | 24 seconds |
| Medium (default) | 25% extra | 18.75 seconds |
| Hard | Original pace | 15 seconds |

Apply one pace to movement and challenge timers, including hazards and bonuses. Keep instructions, menus and results at their normal pace. Keep course generation, goals and point values the same. A future game using the shared game clock inherits difficulty automatically.

Remember the choice on this device. Lock it for the run and its replays. Identify the level on shared scores. Compare personal bests within each level and keep existing records under Hard.

## Decisions for review

- Should Medium be the default and Hard keep the original timing? Awaiting Christine’s review of the layout, pacing and record rules.
