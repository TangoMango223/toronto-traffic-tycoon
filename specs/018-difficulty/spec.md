# 018 · Difficulty

[Tasks](tasks.md) · [Game](../../toronto-traffic-tycoon.html) · [Instruction time](../009-instruction-timing/spec.md)

## Player goal

Players who need more time to react can learn the same commute as experienced players. Experienced players can keep their familiar timing.

## Title screen → Settings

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

## Acceptance checks

- Open Settings by keyboard or touch and choose Easy, Medium or Hard. Show which level is selected and explain the extra time. Start on Medium with no usable preference. A blocked save should still work for this tab.
- During pause, show the current level and explain how to change it on the title screen. Keep Replay, Next Drive and subsequent café visits at that level.
- Start the same code on each level. Match the road, flash targets and café events across levels. At 1.6, 1.25 and 1 real seconds respectively, each challenge advances one game second. Count ETA and time bonuses in game seconds. Keep pause, instruction time and result screens independent of difficulty.
- Keep the 401 distance and hearts, camera pass threshold, police bonus and 504 seat deadline in game units. Use the same clock for movement and obstacles so a safe route stays safe.
- Label results, receipts and copied cards. Keep Coffee Rush streak records and five-stop records separate by level, including when storage fails. The three-stop Daily still has no five-stop record. Keep existing Hard saves readable without copying or overwriting them.
- Check the offline HTML, short landscape screens, keyboard and touch controls. Verify the original timing on Hard and the default on a fresh device.

## Implementation plan

Define the three profiles in one script. Convert elapsed real time at the shared simulation boundary. Each minigame consumes game seconds through its existing update function, including games with private countdowns. Keep the seed independent of the profile. Use the selected profile to scope record storage and retain the original keys for Hard.

## Decisions for review

- Which layout and pacing should ship? Christine approved the Settings sketch, Medium by default and the existing pace as Hard. The plan includes 60% extra reaction time on Easy and 25% on Medium, saved selection, fixed replays and separate records. Tune after playtesting.
