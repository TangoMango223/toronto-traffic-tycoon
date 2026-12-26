# 011 · Back on the 401

**Playable · tuning open** · [Tasks](tasks.md) · [Daily Commute](../001-commute-microgames/spec.md) · [Driving and wallet](../002-driving/spec.md) · [Game](../../toronto-traffic-tycoon.html)

**Current playtest** · [Spec 012](../012-three-game-focus/spec.md) gives Daily Commute one 401 drive, one camera round and one café visit. Standalone 401 Express offers up to three drives. Both use the [same traffic and marked final exit](../002-driving/spec.md#take-the-exit-in-traffic). The repeat schedule, replay menu and toll games below apply only to the full lineup.

**Full lineup** · A Daily Commute can put you back on the highway up to three times. Pause the difficulty ramp. Any drive can be chaotic. Taking the 407 should put you on a different road with a surprise game. Never put names or captions over traffic.

**Traffic cues** · Vehicles communicate through their lights, position, cargo and movement. The strip above the road still warns about cut-ins. The full lineup uses the schedule and toll rules below.

## Daily Commute

“You made it off the 401. Your GPS has other plans.”

Keep five scored stops. The Toronto date determines how many times the highway comes back. Count drives within this run, starting at one on every restart. Each visit draws its own road from the same pool.

| Draw | Stop 1 | Stop 2 | Stop 3 | Stop 4 | Stop 5 |
| --- | --- | --- | --- | --- | --- |
| 30% | 401 | Parking | Coffee Run | Speed Camera Hell | TTC Sardines |
| 45% | 401 | Parking | Coffee Run | 401 again | TTC Sardines |
| 25% | 401 | 401 again | Coffee Run | 401 finale | TTC Sardines |

On a three-drive day, missing the first turn is the joke even if you drove perfectly. The second road opens with **RECALCULATING… BACK ON THE 401**. Coffee gives your thumbs a break before the finale. Show **DRIVE 2 OF 3** with the goal on the existing instruction screen. List each drive separately on the report. Skip pillar recall when Parking is absent.

Keep Random Day’s existing shuffle, transit choice, practice modes and featured opening games. Random Day can also take the new 407 ramp on its one drive. A 407 detour belongs to its parent drive and never consumes an extra stop.

## Driving without a difficulty ramp

Every Daily drive uses the [401 Express generator](../002-driving/spec.md#us3--unpredictable-traffic-beatable-runs). Each road covers 750 m in 33 seconds with 2–9 lanes, two exits, 5–8 cut-ins and three distinct incidents. About 2% of drives reach nine lanes. Drive number still determines the instruction and receipt labels. It no longer sets road width, time or hazards.

An incident can replace an ordinary traffic row. Never stack two required reactions in the same space. Keep three fresh hearts per drive and the existing third-hit failure, recovery and automatic advance. A failed drive still counts toward the schedule. Avoid free points from repeating the same obstacle.

| Incident | Tell | Escape |
| --- | --- | --- |
| Last-second exit | A single amber flash, then a car cuts across two lanes toward a ramp. | Brake to let it cross or honk before it moves. |
| Mattress delivery | A strap snaps and the roof load starts bouncing. Its shadow marks the landing lane. | Move out of the shadow. The mattress and the car share one impact limit. |
| Phantom jam | Brake lights ripple toward you. The lane strip shows the opening. | Brake for a quarter second or slip through the opening. |
| Fifth season | A flashing arrow board and tapering cones close a lane. | Merge on the indicated side before the taper ends. |

### Road events

Deal two to four distinct events per seed in addition to ordinary obstacles and single-row incidents. Use metres so braking gives the player more time. The width change determines which of the first two events fits. Choose the others without replacement. Preserve the planned gap, 27 m reaction distance and one-lane reachability. Give urgent warnings priority over jokes.

| Event | Traffic and player response |
| --- | --- |
| Ontario Construction Season | The right lane ends. Cones taper across up to three blocked lanes and the arrow boards funnel traffic through a gap. Follow the openings. Nobody is working. |
| Just One More Lane | The left lane opens, sometimes taking the road to eight or nine. Two rows of brake lights immediately clog the wider road. Ontario has solved traffic again. |
| The Costco Exit | Two loaded vehicles cut in one after the other. Watch the signals and steer for their vacated lanes or honk. |
| Blinding Lights | A pickup fills the mirror. Steady glare limits traffic visibility to 54 m for up to 100 m of road. Stay out of the pickup’s lane for 0.45 seconds to shake it. Keep nearby hazards and the lane strip visible. |
| Emergency Vehicle | An ambulance approaches from behind in the marked lane. Traffic squeezes aside. Get out of its path before it passes. Blocking it costs three minutes once, with no heart lost. |

Keep the first gantry clear before bringing up the mirror. Pause freezes all movement. Replay repeats the deck, positions, exit and traffic. No event starts after the final approach. Test opening and narrowing roads, event combinations, the latest possible warning and the final exit on keyboard and touch.

**Fairness** · Give at least 0.7 s from the first visible warning to a required move at maximum speed, longer for two moves. Block impossible draws before play. Validate the actual occupied lanes throughout each moving hazard. Allow a driver 250 ms to react, then use real steering speed, braking and horn cooldown. Require a clean path without upgrades, damage protection or buying a toll. A missed exit still costs time and never takes a heart.

**No car labels** · No floating role, brand, speed, arrow text or punchline attached to a vehicle. Keep brake lights, blinkers, hazards, mattress straps and lateral motion. Use the lane strip for directional warnings, signs for destinations and the existing message area for jokes. Keep warnings readable with reduced motion and without relying on colour alone.

## 407 · Pay to escape, then drive it

On one randomly chosen drive per full commute, offer a blue **407 ETR** split after the 750 m finish. All other drives finish on the 401 without a toll gate. Once the chosen drive clears its finish line, give two seconds of unobstructed steering with the price and **SAVE 12 MIN** on the sign. Keep a free lane open and clear of forced merges. Light the ramp when the player enters the right lane. Require a fresh **Space** press or **TAKE 407** tap in that lane. Default to the free road on a held horn, a timeout, insufficient cash or a skipped ramp. Do not open the ramp after the drive has failed.

Commit the toll only when the player confirms. Show the car peel up the ramp, the traffic drop away and the blue overhead gantries take over. Keep the same car, time of day and steering. Give one short instruction on the road before the first target. Draw the surprise before the run and reveal it only after the split.

| Draw | Game | How to play on the 407 |
| --- | --- | --- |
| 35% | **Green Wave** | Steer under the lit chevron on three successive gantries. The next lane lights up as you cross. Clear two of three. |
| 30% | **Cruise Control** | The road is empty. Finally. Use gas and brake to keep the speedometer inside the posted band for three cumulative seconds out of six. The band changes once with advance notice. |
| 25% | **Last Exit to Markham** | Your passenger calls out an exit number. Watch the signs, ignore the look-alike exit and steer onto the correct ramp at the split. Missing it produces “WELCOME TO PICKERING.” |
| 10% | **The Entire Highway Is Yours** | A tumbleweed rolls across an absurdly empty highway. Flashing roadside signs ask for a honk. Press once per flash, with a full horn cooldown between cues. Match two of three. |

Each game takes six seconds of actual driving with its own timer. Start with neutral controls and clear any horn cooldown. Keep the first-drive version forgiving, with adjacent targets, wide bands and longer previews. No new hazards or heart loss on the 407. Award 150 points for a clear, zero for a miss. Both outcomes keep the advertised time saving. Rejoin the normal post-drive sequence automatically and show the game, result, toll and minutes on the receipt.

## State and replay checks

- Use separate deterministic draws for the schedule, each drive, incidents, ramp position and 407 game. Keep unchanged stops’ original seeds. Taking or declining the ramp cannot reroll later stops. Pause, tab blur, touch and Replay preserve the chosen road and follow [instruction timing](../009-instruction-timing/spec.md).
- Settle the original 401 distance, clock and hearts before starting the bonus. Freeze the parent clock. Record one driving result and at most one charge and time saving. The detour adds no extra life, stop, fuel bill, commute record or achievement. Do not grant the finish bonus twice.
- Split the existing 12 km driving fuel budget across drives in proportion to distance. Offer gas once after the first drive. Itemize each repair as it happens, then offer a single insurance decision on accumulated damage after the last drive. Keep the premium cap and the existing commute-wide empty-tank rescue. Compare both claim choices with the receipt.
- Apply the transponder and Highway Miracle through the existing wallet. Test a locked ramp, exact cash, zero toll after credit, a later refund, an aborted run and a repeated confirmation. A $0 crossing still counts as taken. Daily stays stock. No receipts or graphics may display a second charge.
- Run at least 1,000 codes. Cover all three schedules, every incident and 407 mode, each possible ramp position and both free and paid paths. Publish representative replay codes only after verifying them. Test a clean non-paying route, all misses, a missed exit, a last-heart finish and a third hit on each drive.
- Verify five results, one saved commute, correct passes and a complete score breakdown. Test the [idle budget](../009-instruction-timing/spec.md) at two seconds and the default countdown. Manual waits stay manual. Keep the five-stop recap readable on a narrow desktop.

## Playtest codes

Open **Replay Codes**, enter a number and choose **Play Code**. Try `261225` for two drives or `261226` for all three. To test the 407, finish the first drive cleanly, steer to the far right and press **Space** or tap **Take 407** at the blue split.

| Code | 407 game |
| --- | --- |
| `261011` | Green Wave |
| `261025` | Cruise Control |
| `261224` | Last Exit to Markham |
| `261114` | The Entire Highway Is Yours |

## Decisions for review

- **Approved direction** · Christine requested up to three Daily drives, the same range of difficulty on every drive, surprise playable 407 modes and no car labels.
- **Lineup** · Try replacing cameras first and Parking second, keeping Coffee Run and TTC every day. Should a three-drive day instead rotate which two non-driving games survive?
- **Tuning** · Playtest the proposed weights, clocks and incident counts before locking them. Does the second drive feel surprising without exhausting the player before the finale?
- **Toll** · Try one optional ramp, a guaranteed 12-minute saving and points-only bonus games. Should the bonus also be available in standalone 401 practice at no cost?
