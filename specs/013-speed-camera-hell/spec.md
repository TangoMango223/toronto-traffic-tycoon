# 013 · Speed Camera Hell

**Local playtest · tuning open** · [Tracker](tasks.md) · [Full lineup camera rules](../001-commute-microgames/spec.md#us2--five-different-reflexes--p1) · [Three-game playtest](../012-three-game-focus/spec.md) · [Dashboard](../../js/cameras.js)

Christine wants to keep gas and brake, allow up to three rounds per mode and make the safe range narrower and less predictable as play continues. The three events below are approved for the first playtest. The timings, event frequency and pass target are starting points for tuning.

## What changes at the wheel

In the full lineup the four targets always go low, high, low, high. Each spans 20 km/h, and each flash comes after three seconds. Once you know the pattern, you can start braking before you even read the next sign.

Try this sequence instead. You clear **64–70**, brake to **45–49**, then see **28–34**. If you hit gas out of habit, the camera catches you. The challenge is reading the next sign and judging when to let go.

Keep **↑ / W** for gas and **↓ / S** for brake, with the same two pads on touchscreen laptops. Start at 72 km/h. Carry speed through every flash and round. Releasing the controls still lets the car creep faster.

## One stop, up to three rounds

Use the same rules in standalone play and Daily Commute. Draw the length once from the camera seed. Give one round a 1 in 6 chance, two rounds a 2 in 6 chance and three rounds a 3 in 6 chance. This gives players frequent chances to try the hardest bands. Show the length and pass target before play.

| Round | Target centres in km/h | Safe range around centre | Time per flash | Example signs in order |
| --- | --- | --- | --- | --- |
| 1 · Bloor | 30, 45, 60, 75 or 90 | ±7 | 3.0 s | 53–67, 23–37, 83–97, 38–52 |
| 2 · Dufferin | 30 to 90 in steps of 5 | ±4 or ±5 | 2.6 s | 65–75, 35–45, 81–89, 36–44 |
| 3 · The DVP | Any whole number from 30 to 90 | ±2 or ±3 | 2.4 s | 64–70, 45–49, 28–34, 76–80 |

- Draw a new centre and width for each photo. Leave at least **10 km/h between the nearest edges** of successive bands, including across rounds. Choose from valid pairs in either direction. Avoid repeating a fixed up/down sequence. The examples illustrate possible draws.
- Reveal the sign and full countdown together. Lock both until the flash. Even the largest change should leave time to react. At today's 53 km/h per second, going from 0 to 90 takes about 1.7 seconds, leaving 0.7 seconds on the shortest clock.
- Show [instructions](../009-instruction-timing/spec.md) once. After the fourth flash, advance the round counter and show the next target immediately. No extra input, speed reset or reading clock. Pause freezes speed, timing and pending effects.
- Daily uses the Toronto date. Replay and Restart repeat the count, bands and events. New Run deals a fresh standalone seed. Other stops keep their seeds. Daily still goes from the 401 to cameras to one Coffee Rush visit, even after a miss.
- Apply these rules to the active lineup. The [Game Modes menu](../014-game-menus/spec.md) and key **2** start the same standalone game. **Cheat Codes → 500003** repeats all three rounds with a fixed event order. With the focus flag off, preserve the original four shots on the full route.

## Practice code 500003

Accelerate to 83–97 for the first flash. Round two opens with School Zone at 50–60. Round three opens with Spadina Streetcar at 52–58 and puts Don Valley Dip on the third photo at 51–55. Aim for nine clears across the twelve photos.

## Dashboard sketch

The driver cleared six of the first nine shots. Three remain and all three need to count.

```text
 SPEED CAMERA HELL        ROUND 3/3       PHOTO 2/4
 LAST PHOTO       68 km/h    64–70       CLEAR

    TARGET            SPEED                FLASH
     45–49            65 km/h              1.8 s
    ↓ BRAKE       40   [45–49]   ▲65   80

    STREETCAR    RELEASE BOTH FOR LAST 0.3 s
    CLEAR 6/12        NEED 3 OF 3 LEFT
       [ ↓ BRAKE ]                  [ ↑ GAS ]
```

Keep the dial. Mark both edges with ticks and show **BRAKE**, **GAS** or **OK** in text so the narrowest band is readable without colour. Keep the last photo's speed, band and outcome separate from the live sign. Use **PASSED** once the goal is secure or **GOAL MISSED** once it is out of reach. The remaining photos still affect points and fines.

## What counts

| Rounds drawn | Active time | Clear to pass | Miss by one |
| --- | --- | --- | --- |
| 1 | 12 s | 3 of 4 | 2 of 4 |
| 2 | 22.4 s | 6 of 8 | 5 of 8 |
| 3 | 32 s | 9 of 12 | 8 of 12 |

Count clears across the whole stop. A rough first round leaves room to recover. For example, 2 + 4 + 3 clears pass a three-round run. Play every scheduled photo and award the stop bonus only once. Keep existing per-photo points, streaks and miss penalties. Longer runs offer more points and more chances to pay fines.

Judge the whole km/h shown on the dial. For **45–49**, both 45 and 49 are in range, 44 is **TOO SLOW** with no fine, and 50 costs **$65**. Show one scorecard entry with the total, one clear count per round and the final four photos. Keep the temporary wallet and existing saves.

## Three events, two pedals

Show the event and its instruction when the target appears. Mark the start of the special interval on the flash timer. Keep the target, speed and countdown visible. Use text and shapes so the cue works in silence and greyscale. The same rules apply to arrow keys, W/S and the two touch pads.

| Round | Event count | Example using the signs above |
| --- | --- | --- |
| 1 · Bloor | None | Learn to read the next band and time the release. |
| 2 · Dufferin | One | School Zone on photo 1 at 65–75. |
| 3 · The DVP | Two, on separate photos | Spadina Streetcar on photo 2 at 45–49 and Don Valley Dip on photo 4 at 76–80. |

Shuffle the three events once using the camera seed. Deal them without repeats to randomly chosen photos in the rounds above. A full three-round run shows each event once. Clear the special rule at the flash and carry the car’s speed into the next photo.

### Don Valley Dip · Tap the brake

Show a slope sign and **DOWNHILL**. Show **TAP BRAKE** when coasting would take the driver over the maximum in the final second. For the final second, coasting adds 8 km/h per second instead of 1.8. Gas and brake keep their usual strength. Only the speed at the flash counts.

At 77 with one second left in a 76–80 zone, coasting takes you to 85 and a ticket. A tenth of a second on the brake and nine tenths coasting puts you back at about 79.

### Spadina Streetcar · Let go

Show the streetcar and **RELEASE BOTH FOR LAST 0.3 s**. Switch to **COAST** when that interval starts. Release both pedals by the marker and keep them released through the flash. Pressing both together still counts as pedal use.

At 47 in a 45–49 zone, coasting for 0.3 seconds brings the display to 48. Even a brief tap during that interval loses the clear. Show **PEDAL DOWN** if the final speed is in range.

### School Zone · Hold your speed

Show the crossing guard and **HOLD RANGE FOR LAST 0.6 s**. Fill a bar while the displayed speed stays in range. Gas and brake are allowed. Be in range when the interval starts and stay there through the flash.

In a 65–75 zone, a reading of 64 during the hold breaks it. Returning to 70 before the flash still shows **HOLD MISSED**. Mark the broken hold immediately.

### Fair timing and results

- Choose the events and bands together. Allow at least 0.5 seconds to react from either 0 or 120 km/h before driving to the band centre at 53 km/h per second. For Streetcar and School Zone, the driver must be able to reach it before the marked interval starts. Redraw an incompatible sequence before play.
- Pause freezes the interval and preserves any broken hold or pedal violation. Each photo has one outcome. A final speed above the band costs $65 once. Below the band shows **TOO SLOW**. In range, show the event failure or **CLEAR**. Save that reason with the photo.

## Decisions for review

**Christine approved** Don Valley Dip, Spadina Streetcar and School Zone for the first playtest using only gas and brake.

**Playtest defaults** · Use the weighted draw in both modes and score 75% across the stop. Confirm these choices after playing.

1. Should both modes draw one to three rounds as proposed, or should standalone always give players all three for practice?
2. Is a shared 75% goal right, or should the player have to clear three of four in **each** round?
