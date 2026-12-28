# 013 · Speed Camera Hell

**Local playtest · tuning open** · [Tracker](tasks.md) · [POLICE plan](plan.md) · [Full lineup camera rules](../001-commute-microgames/spec.md#us2--five-different-reflexes--p1) · [Three-game playtest](../012-three-game-focus/spec.md) · [Dashboard](../../js/cameras.js)

Christine wants to keep gas and brake, allow up to three rounds per mode and make the safe range narrower and less predictable as play continues. The three events below are approved for the first playtest. The timings, event frequency and pass target are starting points for tuning.

## What changes at the wheel

In the full lineup the four targets always go low, high, low, high. Each spans 20 km/h, and each flash comes after three seconds. Once you know the pattern, you can start braking before you even read the next sign.

Try this sequence instead. You clear **64–70**, brake to **45–49**, then see **28–34**. If you hit gas out of habit, the camera catches you. The challenge is reading the next sign and judging when to let go.

Keep **↑ / W** for gas and **↓ / S** for brake, with the same two pads on touchscreen laptops. Start at 72 km/h. Carry speed through every flash and round. Releasing the controls still lets the car creep faster.

## One stop, up to three rounds

Standalone always plays three rounds. Daily draws the length once from the camera seed. Give one round a 1 in 6 chance, two rounds a 2 in 6 chance and three rounds a 3 in 6 chance. This gives players frequent chances to try the hardest bands. Show the length and pass target before play.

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

## POLICE · Round-three boss

Keep all twelve photos and the events selected by [difficulty](../020-6ix-hell/spec.md). The [roadside encounter](plan.md) follows the final flash and shares the camera scorecard. Its timers do not count toward ETA.

### The reveal

After the last flash of round three, the rearview mirror fills with a little cruiser. Its roof lights alternate slowly. The sign reads **POLICE · PULL OVER**. Use **POLICE** everywhere on the cruiser, badge and dialogue. Keep the lights steady for reduced motion and show the same written cue in every theme.

- Standalone always plays all three rounds and triggers POLICE once, even after twelve misses. This includes key **2**, Game Modes, New Run and code `500003`. Daily keeps its weighted draw and triggers POLICE only on three-round days.
- Keep the last photo visible long enough to read its outcome. A driver with 12 clears gets a different opener. “Twelve perfect photos. Could you take one of me? I keep blinking.”
- The officer is friendly, a little tired and in on the joke. Let the props and awkward small talk carry the comedy. No threats, insults, impoundment or speed-memory quiz.

### 1 · Pull over

**↓ BRAKE · STOP IN THE STRIPES** · Try five seconds. The car steers to the shoulder by itself. A striped bay approaches and a marker shows where the car would stop if the player held the brake now. Start this scene at a consistent speed so the last camera can never leave the player stranded. Stop with the front wheels on or between the stripes to earn the first check.

Early, late or out of time, the car settles safely and the scene continues. Early gets “A little closer, please. I left my hiking boots at home.” Late gets “Perfect. For the next spot.”

### 2 · Glove compartment

**FIND BOTH** · [Roadside stories](../021-roadside-stories/spec.md) replaces the fixed document search. Drag objects to **Throw out** at bottom left or **Give to officer** at bottom right. You can also tap the item and destination. Use the arrow keys to choose, press Space to select, then press left to throw out or right to give. Find both requested items in either order within eight game seconds. A distraction on one run can be a target on the next.

| Wrong item | Officer |
| --- | --- |
| Expired Costco card | “You’ll need to renew that. I mean, eventually.” |
| Coffee receipt from 2019 | “A medium was HOW much?” |
| Canadian Tire money | “I’m six dollars away from a canoe.” |
| Single mitten | “Oh good. I’ve got the other one.” |
| Ketchup bottle | “Keep it. You never know.” |

A wrong pick gets a quick reply while the clock runs. Keep the good finds and allow another try. On timeout the officer helps find whatever is missing. Move on either way.

### 3 · Talk your way out of it

Draw one officer for the encounter. Give a clue before the first question and keep the prop visible. The personality names below are writing notes. The player sees **POLICE**.

| Personality | Visual clue | Opening line |
| --- | --- | --- |
| The Dad | Tiny joke book | “Got fired from a calendar factory. Took a day off.” |
| The Coffee Addict | Two stacked cups | “This is my first coffee. In this hand.” |
| The Professional | Very straight clipboard | “I’ve got one line left on this form.” |
| The Fellow Commuter | Folded detour map | “I left at seven. Yesterday.” |
| The Costco Enthusiast | A suspiciously long receipt | “I went in for milk. I own a kayak now.” |

Ask three linked questions from the requested story. Give eight, six, five or four game seconds per question depending on difficulty, starting when all four replies are visible. Use a fresh arrow press or tap the reply to answer. Keep the officer’s response on screen for two seconds before the next timer. A timeout earns no points and gets a gentle line such as “Take your time. I’ll do the talking.” Never pick an answer for the player. The following examples show the original sketch. See [the lunch story](../021-roadside-stories/spec.md#sketch--one-receipt-two-conversations) for the branching design.

```text
 POLICE                  2/3     5s
 [long receipt]          SMILES  1/3

 Where are you headed?

 ↑ Work. I’m late.
 → Costco. The samples start at ten.
 ↓ Wherever the GPS finds parking.
 ← I was following a really nice bus.
```

For that question, here is the Costco officer’s complete set of replies. Shuffle the positions on a new run. Keep each answer paired with its response.

| Player | POLICE | Smiles |
| --- | --- | --- |
| “Work. I’m late.” | “I’ll keep it short.” | 1 |
| “Costco. The samples start at ten.” | “Which location?” | 2 |
| “Wherever the GPS finds parking.” | “So we’ll be here a while.” | 0 |
| “I was following a really nice bus.” | “Was it the one that says SORRY?” | 0 |

Earn **three smiles across three questions** for the third check. Each question has one favourite worth two, one sensible answer worth one and two silly misses. With the Professional, the direct answer earns two and a second practical reply earns one. A sincere answer always earns at least one. Cap the display at three, play all three exchanges and show the earned reaction after each choice.

**Other possible exchanges**

- “Know why I pulled you over?” → “You saw the coffee on my roof?” → “I was hoping you had a spare.”
- “Any reason for the rush?” → “My iced capp is melting.” → “Understandable. Mine’s soup.”
- “Do you know where you are?” → “I was following Google Maps emotionally.” → “Yeah. It got me yesterday too.”
- “What’s rattling back there?” → “My emergency bag of bags.” → “Good. You’re prepared.”
- “Anything else I should know?” → “My parking expires in 43 seconds.” → “Oh. We both need to wrap this up.”

### Roadside points

Each phase earns points independently. For the first playtest, try **+150** for stopping in the stripes, **+150** for finding both requested items and **+150** for earning three smiles. Show the points after each phase. A miss leaves previous points intact. Finishing the encounter adds **+50** once, even if all three phases time out.

| Phases passed | Bonus total | Officer’s parting words |
| --- | --- | --- |
| 3/3 | +500 | “Perfect. Can you parallel park my cruiser?” |
| 2/3 | +350 | “Two out of three. Better than my turn signals.” |
| 1/3 | +200 | “You know what? We both learned something.” |
| 0/3 | +50 | “We’ll call that a practice stop. Want a mint?” |

The encounter adds no ticket or time penalty. Keep the camera fines, difficulty-specific pass threshold and single scorecard entry. A driver who misses the bay, finds both requested items and earns three smiles gets 350 points regardless of the camera result. Daily continues to Coffee Rush. Replay repeats the stop, item layout, officer and answer positions for the same choices.

## Decisions for review

**Christine approved** Don Valley Dip, Spadina Streetcar and School Zone for the first playtest using only gas and brake.

**Playtest default** · Keep the shared 75% goal. The roadside verdict is separate.

### POLICE

**Christine’s direction** · Guarantee a boss in round three. Use only **POLICE**. End with a friendly, silly conversation where the officer answers the player. Christine liked the speed-camera playtest.

**Approved for playtesting** · Keep the encounter at the end of round three and leave the first two rounds alone. Try the five personalities, five-second replies and phase rewards above.

**Christine approved** · Every standalone run reaches round three and includes the POLICE boss regardless of score.

**Christine’s scoring direction** · Give each phase its own reward, with a smaller reward possible at 0/3. Christine approved +50 for finishing and +150 per successful phase. Playtest the timing and jokes before further tuning.
