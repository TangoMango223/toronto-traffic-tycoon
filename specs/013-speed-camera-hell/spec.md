# 013 · Speed Camera Hell

**Proposal for Christine** · [Tracker](tasks.md) · [Current camera rules](../001-commute-microgames/spec.md#us2--five-different-reflexes--p1) · [Three-game playtest](../012-three-game-focus/spec.md) · [Dashboard](../../js/cameras.js)

Christine wants to keep gas and brake, allow up to three rounds per mode and make the safe range narrower and less predictable as play continues. The numbers and optional events below are playtest proposals.

## What changes at the wheel

Today the four targets always go low, high, low, high. Each spans 20 km/h, and each flash comes after three seconds. Once you know the pattern, you can start braking before you even read the next sign.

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
- Limit the first playtest to the active three-game lineup. Keep the full lineup and its old replay codes, including `500003`, on the original four shots while paused.

## Dashboard sketch

The driver cleared six of the first nine shots. Three remain and all three need to count.

```text
 SPEED CAMERA HELL        ROUND 3/3       PHOTO 2/4
 LAST PHOTO       68 km/h    64–70       CLEAR

    TARGET            SPEED                FLASH
     45–49            65 km/h              1.8 s
    ↓ BRAKE       40   [45–49]   ▲65   80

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

Judge the whole km/h shown on the dial. For **45–49**, both 45 and 49 clear, 44 is **TOO SLOW** with no fine, and 50 costs **$65**. Show one scorecard entry with the total, one clear count per round and the final four photos. Keep the temporary wallet and existing saves.

## Optional surprises

Try the tighter bands on their own, then add **Don Valley Dip**. It changes when you release the brake and uses the same two keys. For any trial, pick at most one marked photo per run, in round two or three. Show its cue with the sign and never stack effects.

| Event | What the player sees and does | How it counts |
| --- | --- | --- |
| **Don Valley Dip** | **DOWNHILL +8** and a slope sign. During the final second, coasting adds 8 km/h instead of 1.8. Enter low and tap the brake to stay in range. | Gas and brake keep their usual strength. Judge the one speed at the flash. |
| **Speed Trap on Spadina** | A streetcar displays **DING DING · COAST**. Release both pedals for the last 0.3 s. Aim just below centre and coast through the flash. | A pedal held during that window costs the clear. Show **PEDAL DOWN** if the speed was correct. Only a fast final reading earns a fine. |
| **School Zone** | **HOLD 0.6 s** with a crossing guard and a filling bar. Stay in range for the last 0.6 s instead of dipping in at the flash. | Leaving the band during that window loses the hold. Fine only a fast final reading. Show **HOLD MISSED** for a broken hold with a clean final speed. |

For early checks, allow time to reach the band before the first required reading. Skip the event if a driver starting at either speed extreme would have less than 0.5 s to react. Keep the ordinary target and countdown.

## Decisions for review

1. Should both modes draw one to three rounds as proposed, or should standalone always give players all three for practice?
2. Is a shared 75% goal right, or should the player have to clear three of four in **each** round?
3. Should we start with the bands and clocks alone, or include one of the marked events in the first playtest?
