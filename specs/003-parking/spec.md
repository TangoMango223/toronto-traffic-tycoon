# 003 · Yorkdale on Boxing Day

**Playable · tuning open** · [Play offline](../../toronto-traffic-tycoon.html) · [Implementation plan](plan.md) · [Tracker](tasks.md)

A cart rolls across the aisle. A driver has their signal on for the closest space. Do you race them for it or take the long way to the other side? Either way, you still have to stop between the lines.

Yorkdale is the home lot, not the only lot. Each commute deals one venue from the rotation in US5, previewed before play, so Tuesday's problem is Costco carts and Thursday's is downtown sign hell. The rules below never change; only the venue's one modifier does.

Keep the four directions and the 13-second limit. **Each lot gives you one shot. Park in two of three to pass.** Timings, probabilities and rewards are initial playtest values.

## US1 · Get the car into the space

I want to feel how close I came to clipping the bumper, even when I picked the right bay.

1. The two-second preview shows the crowd level, venue rule and goal of two parks. Teach the controls in order. Move left or right to a P, hold Up or Down toward the space, then release in the stripes. Show a miniature stop gauge with a pointer inside the striped band. Name the venue once and keep the lot 2 sign time visible when it applies.
2. Each lot starts in the centre of an aisle with five, seven or nine columns. Left and Right move one column per tap. Hold to repeat. Let go to wait. The two rows sit above and below the car. Mark only open bays with a **P**. Dim parked cars and mark the red car's next move on its roof. Show the direction and number of taps to the next stop. Paint the safe steps on the pavement. Guide players up to a crossing, advise waiting until it clears and let them take an early gap at their own risk. Mark a reversing SUV as leaving and wait for it to clear before offering a turn.
   - With two choices, show both routes from centre. Leave the sign comparison and the decision to race to the player. Once the rival takes a space, point back to the remaining one.
   - At an open bay, show the exact direction to hold, or tap for a gold P. During the turn, show the striped stop zone in the bay and cue the release on the car when the pointer enters the stripes.
3. Line up and hold Up for the top row or Down for the bottom. The car pulls in and a pointer fills a large horizontal gauge from left to right in 1.20 seconds. Release while the pointer is between the striped posts to park. The pointer and the car's depth in the bay move together, so the player learns to read the car, not just the bar: nose at the post line means the pointer is at the post. A tap stops short. Hold too long and the bumper meets the wall. No extra button or simultaneous inputs required.
4. Starting a turn commits to that bay. It wins the space immediately if the P is open. A rival or obstacle arriving later cannot interrupt the manoeuvre. Steering is locked until the outcome. Release exactly on either post counts. The lot clock keeps running.
5. A clean park, a mistake or a timeout settles the lot once. Show the car's stopping position and a short reaction for 0.40 seconds, then cut to a fresh lot. Reset to centre and require fresh input. Play the third even after two wins or two misses.

| Lot | Active limit | What changes |
| --- | ---: | --- |
| 1 · Upper deck | 3.60 s | Learn the stop with one clear warning to read. Always a standard space. |
| 2 · Food court | 3.60 s | A different obstacle changes your route or timing. |
| 3 · Last entrance | 4.60 s | A rival races you for a shortcut. A second P offers a way out. |

Three reactions take 1.20 seconds, for at most 13 seconds total. Finish early when the last reaction ends. Unused seconds contribute to the existing time bonus without extending another lot. Show the **current lot countdown** next to the lot number and keep the overall round bar and goal visible.

## US2 · Read a busy lot

I want to recognize trouble from the artwork and decide what to do before it costs me.

| Obstacle | Visible warning | Player decision and consequence |
| --- | --- | --- |
| Runaway cart | A cart and dashed arrow cross a striped line between two columns. | Wait for it to pass or cross before it arrives. Trying to cross while blocked dents the door. “That cart kept the loonie.” |
| Reversing SUV | White reverse lamps and a moving chevron point out of a bay. | Wait for the SUV to leave. The chevron becomes a P as soon as the bay is clear. Turning early hits the bumper. “They saw you. Probably.” |
| Goose parade | Webbed footprints lead across the aisle. A goose and goslings follow in two groups. | The line stays closed through the gap until the last gosling crosses. Moving into it triggers an emergency stop. “The geese have right of way.” |
| Raccoon | A masked raccoon runs out for a doughnut and doubles back. | Wait until it returns to the curb or slip by before it starts. Braking for wildlife costs the attempt. |
| Parking gate | A striped arm and red lamp block the aisle from the start. | Wait for the arm to retract. Forcing it dents the car. |
| Fake vacancy | An empty bay has a large X over a cart corral or a hatched loading zone. | Ignore the tempting shortcut. Turning into the X costs the attempt. “You parked in receiving.” |
| Line hog | A pickup straddles the paint next to a P with two inward arrows. | Brake earlier in a shorter striped band or choose a roomier P when offered. “Nice truck. Both spaces yours?” |
| Spot thief | A blinking turn arrow and a shrinking ring surround one P. | Start the turn before the ring empties for a bonus. Otherwise the rival parks, the P disappears and the second P stays. Losing the race alone costs nothing. “They've been signalling since Finch.” Rivals have personalities: the hazard-light double-parker blocks one column while "just running in"; the grandma reverses out at 2 km/h for the whole lot; on Boxing Day only, the no-signal BMW claims its ring 0.3 seconds faster, because of course it does. |
| Pull-through | A rare double bay with daylight at the far end and a gold P. | Drive straight through: no stop gauge, park counts, +40 points. “PULL-THROUGH. JACKPOT.” Appears as the lot 3 fallback on roughly one round in eight, never as the rival's bay. |

**Read the road.** Carts, geese, raccoons and gates block one marked crossing between columns in either direction. They never hit a stationary car. An SUV blocks only its bay. A rival claims only the ringed space. A fake vacancy never shows a P. Every playable space sits two to four moves from centre. Two choices always lie on opposite sides.

**Read the clock.** Show each moving obstacle's path and countdown at least 0.65 seconds before it closes. A cart blocks for 0.45–0.70 seconds, geese for 0.75–1.05 seconds including the gap. A raccoon blocks for 0.75–1.05 seconds including the return trip. A gate starts down and opens at 1.00–1.60 seconds. An SUV starts visibly occupied and opens at 1.00–1.60 seconds. A rival claims at 1.45–2.10 seconds from lot start. A crossing is closed from its start instant until just before its end. At the rival's claim instant the rival wins. A valid release exactly at the lot deadline wins the tie.

**Read the stop.** The striped band appears as soon as a P is in view, with the selected bay's gauge enlarged when aligned. Standard spaces use the day's band below. A line hog shifts the band to 0.50–0.78 seconds. Use the same fill speed for every car. Mark the middle 0.10 seconds with a star for a perfect stop. Keep posts visible over the car, and keep captions clear of both rows.

## US3 · Get a different challenge tomorrow

I want the same code to reward practice and a new code to surprise me. The crowd level changes how many things I have to watch at once, even if I already know the controls.

| Crowd level | Draw | Obstacles in lots 1 / 2 / 3 | Standard release band | Example finale |
| --- | ---: | --- | --- | --- |
| Lunch rush | 25% | 1 / 1 / 2 | 0.60–1.00 s | Beat the rival or wait for a reversing SUV. |
| Saturday | 50% | 1 / 2 / 3 | 0.65–0.95 s | Race past a cart or take the tight space opposite. |
| Boxing Day | 25% | 1 / 3 / 4 | 0.70–0.90 s | Beat the rival to a tight space or wait for the geese and the SUV. |

- Draw the level once per Parking round. Count each named obstacle once per lot. Mix types, sides, rows, distances, warning times and combinations. Mirror the layouts and vary the approach. No two successive lots repeat the same target arrangement.
- Give the upper deck, food court and last entrance distinct scenery and name each on the lot clock. Deal each width once per round, except at Vaughan Mills where seven and nine columns alternate to keep the three-move rule. Keep decorations outside the aisle. A nine-column finale pairs a two-step race with a four-step fallback so the trip between them still takes six steps. When lot 2 offers a single space, change the side or distance from lot 1. On a three-step approach after lot 1, vary the crossing between the second and third steps.
- Lot 1 draws a cart, geese, raccoon, gate or SUV. Lot 2 has one P and at least one moving obstacle different from lot 1. Lot 3 always has two Ps including the rival's. Give the fallback its own obstacle. Never put a reversing SUV in the rival's bay. Across three lots use at least three different obstacle types.
- Place crossings where they affect a real route. Allow at most one crossing per side and two simultaneous moving warnings on screen. Stagger the rest. At least one lot must punish rushing straight to the target even with a well-timed stop. No invisible hazards, surprise loss of a committed bay or forced collision.
- Both final choices must be winnable from centre. After chasing the rival all the way to its column and losing at the ring's expiry, a player who reacts within 0.35 seconds must still have a clean route to the fallback. Allow time to park and at least 0.25 seconds to spare. Mistakes never reroll a later lot.
- Daily Commute fixes the challenge for the Toronto date. Random Day draws a fresh code, which may repeat a crowd level. Replaying a code repeats every lot and timing in this release regardless of prior rounds, money, upgrades, device or frame rate.

### One possible Boxing Day finish

You're two moves from a tight P on the upper left and three from a lower-right bay. The rival's ring runs out at 1.70 s. The SUV vacates the right bay at 1.05 s. A goose crossing on the right is announced at 1.05 s and blocks travel from 1.75 to 2.60 s. Take the left by starting the turn at 1.30 s and releasing at 1.94 s. Or let the rival win, wait out the geese and park on the right. The [walkthrough](review.html) shows both endings.

## US4 · Make the gamble worth it

I want to know why I missed and have a reason to risk the contested spot.

| Result | Immediate effect |
| --- | --- |
| Park inside the band | One shared hit and streak increment. Add 50 points for the star and 75 for successfully parking in the contested bay. Bonuses stack and never count as extra parks. |
| Stop outside the band before the wall, time out, enter a marked X or brake for geese or a raccoon | One miss, no cash fee. Show the specific cause, such as “Still in the aisle!” or “Level 4 forever.” |
| Hit a cart, closed gate, occupied bay, reversing SUV, parked rival or end wall | One miss and a single fictional $25 charge naming the object. Show the impact on the sketch of the car. |

Every miss adds the existing two minutes, spills five coffee points and breaks the streak. A held input cannot cause a second charge. If time expires during a turn before the wall, count a timeout. At full gauge without a valid release, count a wall hit.

Keep the ordinary parking charge or the free distant parking delay once per round, the $1 cart return for three successes, the shared finish bonus and the four-minute failed-round delay. A miss never costs a 401 heart. Finish with **YORKDALE 2/3** or the actual total, then continue the commute automatically. A perfect three earns “Found parking before the mall opened.”

## US5 · A different lot every day · P2

I want to recognize the venue from the artwork and know its one trick before the clock starts. The commute code deals the venue; the preview names it and states its modifier in one line. Modifiers change flavour and one rule, never the fairness guarantees in US2 and US3.

| Venue | Modifier | Receipt flavour |
| --- | --- | --- |
| Yorkdale | None. The classic. | “Valet was right there.” |
| Pacific Mall | Bays one column tighter; line hogs twice as likely. | “Parallel parking is a team sport here.” |
| Costco | Runaway carts in every lot; the loonie matters. | “You came for milk. You bought a kayak.” |
| IKEA North York | Lot 2's P is behind a fake vacancy you must drive past. | “You parked in BILLY. Aisle 4.” |
| Vaughan Mills | The lot is enormous: targets sit three moves from centre. | “Steps goal: complete.” |
| Pearson garage | Parking charge ticks up $1 per second of lot time. | “That spot cost more than the flight.” |
| Downtown Green P | Sign Hell (US6) replaces lot 2. | “$4.50 for twenty minutes. A steal.” |

Under a winter theme, snow covers the bay lines: the striped band is partially buried but both posts stay visible, so the stop stays readable and fair. The result card reads “Lines are a suggestion in February.”

## US6 · Sign hell and finding the car again · P2

**Ticket feedback.** After a successful illegal park, keep the park credit and show a yellow “PARKED / $30 TICKET” banner with the chosen sign’s restricted hours above the lot. Repeat the fine and hours on the round result so players can read them after the short lot reaction. Keep ordinary legal parks green.

**Sign Hell.** Lot 2 always uses signs at Downtown Green P. It has a 10% chance at each venue except Downtown Green P, Costco and IKEA. Try featured code `500000`. Compare the displayed time of 8 AM or 5 PM with the two no-parking windows, 7–9 AM and 4–6 PM. Exactly one bay is legal. Permit, snow-route and two-hour signs remain proposals. Park in it with the normal gauge. Choosing the illegal bay parks cleanly and earns a $30 ticket on the receipt: “The sign was right there. All three of them.” The signs must be legible at phone size and the correct answer must follow from the previewed time alone.

**Find your car.** After the final park, flash the location for one second: “P2 · BLUE PILLAR.” At the end of the commute, before the disaster card, ask “Where did you park?” with three choices. Tap a location directly or use Left, Up or Right. Show the correct location with the outcome. Correct: +50 points, “You took a photo. Smart.” Wrong: +4 minutes wandering, “Level 4 forever.” This never changes the parking pass, streak or charges; it is a memory callback, not a fourth lot.

**Validation.** If the commute's spending passes the venue's validation threshold, the ordinary parking charge is waived and the receipt says “VALIDATED. FREE.” On roughly one round in ten the ticket is lost instead: pay the daily maximum, “Lost ticket. The machine has no mercy.” Both post once, through the existing wallet rules.

## Playtest rulings

- The first lot teaches yielding. Venue requirements take priority over the usual obstacle mix. Costco repeats carts, IKEA includes an extra X when needed, and Sign Hell replaces the second layout. Pacific Mall squeezes the painted bays at every width. Line hogs move the stop earlier even when the day's normal band is narrower.
- Gold pull-throughs skip the gauge and give 40 bonus points instead of a precision bonus. The old tap strategy can never earn two parks.
- Flash the last successful location during the result. Skip recall after zero parks. Allow three seconds to choose left, up or right. Silence counts as wandering. Resume a paused turn by holding the original direction again.
- Use spending through the end of parking, before the ordinary fee. Meeting the threshold counts. In the venue order above the fictional validation thresholds are $40, $30, $50, $45, $35, $60 and $25. A lost ticket overrides validation and costs the $35 daily maximum. Pearson adds $1 per full second of active lot time to the ordinary fee. Keep the distant free option if the ordinary fee is unaffordable.

## Acceptance checks

1. A player using the old tap-to-park strategy cannot score a normal park. Only the gold fallback allows a tap. Demonstrate a clean three and a two-of-three pass. Verify one-of-three fails and all five games still run.
2. Across 1,000 codes, reproduce each layout twice, exercise every obstacle and all three widths, all tiers and both rows, and demonstrate three reachable parks for every code using realistic input delays. Also prove the contested route and the late fallback separately.
3. Test immediately before, on and after both band edges, the crossing boundaries, SUV departure, rival claim, wall and timeout. Verify one outcome, charge and reaction at most per lot. A rival claiming during a committed turn cannot steal the space.
4. Check points, streaks, coffee, cart return, parking costs, debt and the receipt on clean, broke and failed runs. Verify 13 seconds maximum including feedback, no idle soft lock and no wait for confirmation.
5. Play with keyboard, WASD and one thumb in portrait. Pause and lose focus mid-turn and mid-warning. Freeze every timer, preserve depth, and resume without an accidental release or stale hold. Confirm that colour alone and sound are never needed.
6. Compare first-play results across levels. Track why players miss and whether they try both final routes. Tune until higher crowds feel harder, players can explain the cues and a repeat attempt improves their result. [Playtest procedure](plan.md#player-review)
7. Deal every venue and verify its modifier is previewed, applies once, and keeps both lot 3 choices winnable from centre. Verify the pull-through needs no gauge, posts +40 once, and never replaces the rival's bay.
8. Exercise every Sign Hell time and sign pair: exactly one legal bay, signs legible at 320 px, illegal choice parks and posts one $30 ticket. Verify the find-your-car flash, three choices, +50 or +4 minutes, and no effect on pass or streak.
9. Verify validation waives the parking charge once past the threshold, the lost ticket posts the daily maximum once, and the Pearson per-second charge stops when the lot settles.
10. Follow the displayed steps on a phone and desktop. Check both rows, overshooting a space, approaching a crossing, a departing SUV and a lost race. No cue should direct a turn into a blocked bay or reveal which sign is legal.
