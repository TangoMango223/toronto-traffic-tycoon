# 002 · Driving on the 401

**In progress** · [Play offline](../../toronto-traffic-tycoon.html) · [Plan](plan.md) · [Tasks](tasks.md) · [Commute](../001-commute-microgames/spec.md)

Press **1** for up to three standalone drives or **Enter** for one drive followed by cameras and Coffee Rush. Both share traffic rules during the [three-game playtest](../012-three-game-focus/spec.md). The full lineup adds Gas Run, insurance and the shared wallet. The [original sketch](review.html) preserves the early design. The [plan](plan.md) identifies what is playable and which ideas still need work.

## US1 · One life, three hits

Reach 750 m in 33 seconds with at least one heart left. Every [Daily drive](../011-highway-chaos/spec.md), Random Day and practice run uses the same road rules. Three full hearts represent a single life. Each obstacle collision empties one heart. The third immediately fails Driving, even if earlier gaps were cleared. Show “You’re taking the GO train.” The car limps on with hazard lights at up to 60 km/h for up to three seconds, ending earlier at the line or the deadline. Full commutes continue through the remaining stops. Timing out also fails Driving. A clean finish, coffee pickup or toll decision never restores a heart. Restarting the run restores all three.

Keep the gauges on the road. During a stop, show the decision, its costs and the controls for the current device. Group each Garage price with its effect and explain locked prices once.

A double obstacle at the same distance is one impact. Flash the lost heart, shake the car briefly, apply the existing spill and repair fees once and keep steering responsive. Give 0.55 s of protection from duplicate damage. Only count genuinely avoided rows as clean passes.

## US2 · Hit something, feel it

Impact penalties scale with the car’s current speed. The example below starts at 100 km/h. During recovery the accelerator adds at most 12 km/h per second. Then the existing acceleration resumes. Braking and steering always work.

| Impact | Speed lost | Speed after | Recovery | Sample reaction |
| --- | --- | --- | --- | --- |
| Cone | 20% | 80 km/h | 0.25 s | That cone had seniority. |
| Pothole | 35% | 65 km/h | 0.45 s | Front wheel’s in Etobicoke. |
| Car | 45% | 55 km/h | 0.60 s | Congrats. You’re the delay. |
| Truck | 60% | 40 km/h | 0.80 s | Now shipping to Brampton. |

At low speed a collision must still slow the car. The old 40 km/h floor could accelerate a car braking at 38 km/h. Show the actual speed delta next to the speedometer. A full second of readable text should stay above the horizon, away from the next obstacle. Prioritize a crash over routine points. Rotate the lines without repeating one in a run.

## US3 · Unpredictable traffic, beatable runs

Each seed draws 19–21 unevenly spaced rows. Leave at least one opening per row and mix cars, trucks, cones, potholes and bouncing tires with three different [incidents](../011-highway-chaos/spec.md#driving-without-a-difficulty-ramp). A tire has the same impact and recovery as a pothole. Show drivers through movement, lights and cargo. Keep labels off vehicles.

Vary tight clusters, both exits and the coffee pickup. Without the horn or brake, even the shortest clean route needs at least 15, 16 or 17 lane changes on roads with 19, 20 or 21 rows respectively. Break up long left-right loops. Holding either edge should cost all three hearts.

Place the first hazard at 48 m or later and the last by 710 m. Leave at least 27 m between rows and at least 27 m from each split to the next row. Preserve a reachable route at full speed. A forced move crosses at most one lane per row. No more than two consecutive rows can share a safe lane. Block the centre lane at least three times. Use a clear two-second ramp after a successful finish on the selected commute drive. Confirm in the right lane to take the 407. Practice has no toll. Avoiding the toll or taking it never counts as an impact. Once the car passes the toll point, replace the choice with the actual outcome. A paid crossing shows the charge and 12 minutes saved. Distinguish a locked lane from a chosen free route.

## US4 · Commentary on the whole commute

Use a quick reaction on each distinct event. Examples include “Someone let you merge?!” on a narrow escape, “The 401 is moving. Call the news.” after three clean passes, “Double-double. Single lid.” for coffee, “Your bill beat you home.” on the 407, and “Kept your cash. Lost Tuesday.” when skipping it. The third-hit gag overrides the ordinary impact line. Use a pool per event so another run brings different jokes.

## US5 · Read the signs (you can't)

Use [Toronto 401 interchange numbers](https://www.thekingshighway.ca/MILEAGE/Hwy401chart.htm) on two sign gantries. Lane assignments and distances are compressed for the game. Show the target at each split. The second gantry includes a nearby exit number. Both splits use the same destination as the final exit.

- Countdown markers sell the panic: 800 m, 400 m, EXIT ONLY, then the split. Crossing the gore point late (the last-second swerve across the painted triangle) counts as a near miss, not an impact, but adds a “Gore point. Bold.” reaction and a small delay.
- Wrong exit never costs a heart. It costs time and dignity: +3 minutes, GPS says “Recalculating… recalculating… giving up,” and the receipt gains a line such as “Scenic tour of Scarborough” or “Etobicoke, unexpectedly.”

### Last chance to exit

After a successful 750 m drive, draw one challenge on 70% of free 401 finishes. The other 30% coast normally. Standalone drive three always draws a challenge when the player reaches the exit with a heart left, regardless of either previous result. Choose evenly among the three below. A failed drive skips the exit. A paid 407 trip replaces the exit challenge. Resolve the 407 choice first and keep the saved 401 clock, fuel, hearts and result intact. Replays keep the same destination and challenge.

### Beat the traffic, then take the exit

Stay on the existing road. Each encounter brings two neighbouring lanes into play near the player. Clear two of up to three moving checkpoints, each 3.6 seconds apart. An amber lane is a setup cue. Green arrows show where to be when the striped line reaches the car. A second failed checkpoint ends the attempt. Show the boss, clears, remaining time and the next input. Keep the lane count and the regular steering controls.

| Boss | Opponent | What the driver does |
| --- | --- | --- |
| Blinker Tax | A driver cuts across to steal your space. | Tap Space or Signal in the amber lane to bait them. Steer into the lane they abandon before the line. |
| Blinding Lights | A pickup follows you in the mirror. A truck in the next lane drops back. | Wait for the truck to pass behind you, then change into its lane to block the pickup. Repeat with the next truck. Keep the glare steady inside the mirror. |
| Canadian Standoff | Two drivers keep waving each other through. | Honk with Space or Honk when both brake lights are red. Follow the driver who pulls away through the gap. |

After two clears, show the actual exit number and destination. Mark the rightmost lane green and give the player three seconds to get there. Hold that lane as the finish line passes under the car. No off-road turn or extra input is required. A win awards 100 points. Missing the exit adds one wrong exit and three minutes. Show and record the outcome once. Keep the saved drive result, hearts, fuel and driving clock.

## US6 · GTA mentions everywhere

Place-name and landmark jokes should rotate through signs, commentary, intro cards and the receipt, so a second run name-drops a different corner of the GTA.

- Variable message signs: “COLLISION AT YONGE. EXPECT DELAYS.” (you are the delay), “SLOW DOWN. MOVE OVER.”, “DRIVE SAFE. TEXT LATER.”, and an HOV gag: “HOV 2+ — MANNEQUINS DON'T COUNT.”
- Round intro traffic report, radio style: “401 eastbound collectors slow through Yonge, express moving, DVP southbound crawling from Eglinton, Gardiner… good luck.” Rotate the routes named: 401, DVP, Gardiner, QEW, 400, 427, 404 and Highway 7.
- Proposed additions to the roadside art include CN Tower on the horizon, a plane climbing over the 427 near Pearson, the Yorkdale sign, the Humber River and Don Valley bridges, and exit signs for the Toronto Zoo and Canada's Wonderland.
- Commentary name-drops by neighbourhood: Vaughan, Markham, Scarborough, Etobicoke, Mississauga, Brampton, North York and Rexdale. Example: “Front wheel's in Etobicoke” already does this; extend the pool (e.g. “That merge was pure Kennedy Road.”, “Vaughan is judging you.”).
- Receipt line items stay GTA-flavoured: 407 bill, Green P ticket, Presto tap, “scenic tour” wrong-exit charge.

## US7 · Fun layer (player feedback, Dec 24)

- Honk must do something: honking moves a left-lane camper or startles a merging car back, on a cooldown. Over-honking fills a road-rage meter; full meter means everyone brake-checks you.
- Traffic personalities, telegraphed and learnable: left-lane camper at 90, no-signal lane changer (indicator blinks exactly once), mattress-on-roof car, student driver, delivery van with hazards on in a live lane.
- Expect five to eight cut-ins per run, from either side. Some drivers aim for the gap you just used. Watch for one amber blink and a directional warning on the lane strip at least 27 m before contact. Dodge into the opening or honk to clear the car. The code fixes the timing.
- Reward bravery: near-miss bonus for threading between two cars, streak multiplier, and drafting behind a truck for speed with debris risk.
- Damage shows on the car (hubcap, dragging bumper, dangling mirror). Third hit: hazards on, capped at 60 km/h, show up to three seconds of limp mode. The third impact forfeits the driving clear.

## US8 · Lane count is not fixed at three (player feedback, Dec 24)

The initial lane count varies by code. Once per run, a new lane opens on the left or the right lane closes. Larger closures and exit-only conversions remain design ideas.

- Every drive stays between two and nine lanes. For this playtest, 93% of roads stay within two to seven lanes, 5% reach eight and 2% reach nine. Nine-lane roads widen from eight to nine or narrow from nine to eight in equal shares. The draw is the same in every mode and round. Replays keep the same road. On eight- and nine-lane stretches, align the lane strip with the exit panels. If space is tight, keep the full destination in the banner and show just the exit number on each panel.
- A warning announces a lane ending, an Express transfer or a faster HOV lane on the left. A four-to-two squeeze with construction barrels and a forced right-hand exit under a gantry are proposals.
- Narrow roads (2 lanes) mean fewer escape routes but lighter traffic; wide roads (6–9 lanes) mean more traffic personalities and longer exit-panic crossings. Difficulty comes from the combination, not lane count alone.
- Fairness rules carry over from US3 at every width: a reachable route always exists, a forced move crosses at most one lane per row, sign gantries show one panel per available lane group, and the road stays readable on phone-width screens (lanes narrow, cars do not shrink below legibility).
- Possible squeeze jokes include “Four lanes to two. Bold strategy.”, “The collector giveth, construction taketh away.”

## US9 · Themes and seasons (future step)

The [three playable looks](../005-commute-themes/spec.md) change the scenery. The following proposals would also change driving rules.

If a future playtest adds conditions, the code would select the hazards and handling. Pinning a look would still change scenery only. The current daily cycle follows the day of the month.

- **Winter storm:** reduced visibility, slippery steering (longer slide, earlier braking), snowplow echelon blocking lanes in formation, frozen washer fluid, “first snowfall” drivers. Hazards: black ice patches, snowbank-narrowed lanes.
- **Spring:** pothole season peaks, rain and truck spray, construction season officially begins (more cones, more lane ends), geese return with goslings. Commentary: “Pothole or portal to Etobicoke?”
- **Concert / event season (summer):** Jays and concert crowds, road-closure detours, cottage traffic heading for the 400, surge-priced everything, patio-season pedestrians near exits. Density names like “Leafs just got out” live here year-round as a joke.
- **Night drive:** headlight cone limits how far ahead hazards resolve, raccoon eyes glow at the shoulder, overnight construction closes lanes with arrow boards, empty-road temptation to speed meets the camera round next door. Calmer music energy, sharper surprises.
- Later candidates: fall school-zone season, holiday lights traffic, heat-wave AC failure. Each theme ships with its own commentary pool and at least one unique hazard, or it is just a filter.

## US10 · Gas prices: the other GTA sport (player feedback, Dec 24)

A lot of GTA drivers watch gas prices like a stock ticker and will cross town to save a few cents a litre. That is a decision system, not just a meter.

- **Gas as a resource:** alongside coffee, cost and minutes, the car burns gas across the commute. The range estimate lies like the ETA does (“62 km to empty” for a suspiciously long time, then 9). Low-fuel light is a warning, not an instant fail.
- **The cheap-gas fork:** a price sign appears mid-route or between rounds: station A at 141.9 with a three-car queue, station B at 156.9 and empty. Cheap costs minutes, expensive costs dollars, skipping both risks running dry. The receipt does the honest math: “Saved $1.80. Spent 22 minutes.”
- **Costco gas queue** as the boss version: cheapest price in the GTA, longest line, hose-reach puzzle (your tank is on the wrong side), and one driver who leaves to get a hot dog. Vaughan and Markham locations name-dropped in commentary.
- **Pump micro-prompts** (reuse Coffee Run inputs): stop the pump at exactly $20.00, decline the car-wash upsell three times, pick regular when the car clearly does not need premium, squeegee the windshield before the light changes.
- **Gas Run.** Choose Game Modes → Gas Run or press G to go straight to the pump. Stop at $20.00 with Space or the Stop button for 150 points. Use the same three-second meter and timing window as the commute. Show the amount and outcome, with replay and title actions. This standalone game needs no code, drive, upgrade or cash. It leaves the wallet and five-stop schedules alone.
- **Station choice.** After a full-day drive, Gas or Gamble and Midnight Hike offer the same choice. Show a four-second countdown. Add three seconds once if the player tries to skip or chooses a station they cannot afford. Require a second Space or Skip tap before skipping early. Either affordable station still works after the first tap. Explain when neither is affordable. A timeout skips without buying anything.
- **Replay Codes.** Keep numeric runs separate from Game Modes. Identify each replay as a five-stop commute or a single coffee visit before play. Keep existing codes and their round order.
- **Midnight prices.** Filling before a predicted hike adds “Beat the hike. Smug.” to the receipt. A hike that changes future prices remains a proposal.
- Running dry never ends the day: hazards on, push the car, CAA jokes on the receipt, big minute penalty. Gas station detours never cost a heart.

## US11 · Money matters: wallet, earnings and prices (player feedback, Dec 24)

Prices and purchases only bite if money is finite. The commute runs on a wallet: what you start with, what you earn, and what everything costs are one economy across all five rounds, not per-round points.

- **Starting wallet.** The code draws Broke ($40), Employed ($120) or Bay Street ($400). This changes what the player can afford. Manual tier selection remains a proposal.
- **Earnings.** Arrival time and clean streaks affect pay. Friday doubles base pay. Rent falls on the first. Carpool cash and cart returns add income. [Coffee Run](../004-coffee-run/spec.md) awards a rim prize or office delivery payment only when the corresponding challenge succeeds.
- **Spending:** the 407 toll, gas (US10), coffee, selected tips, Green P parking, Presto fare, repairs, camera fines and pump upsells. Tolls, gas prices and event-night parking vary by code. Yesterday's cheap choice is not guaranteed today.
- **Can't afford it is gameplay:** unaffordable options grey out with “INSUFFICIENT FUNDS” (the 407 literally locks). Fallbacks always exist and always cost something else: the slow free route, the queue at the cheap station, or the credit card, which adds interest and a minimum-payment line to the receipt. Debt never soft-locks the day; there is always a free, slow, dignity-costing way through.
- **Insurance, the GTA tax:** hits raise your premium at renewal. After a crash, choose: claim it (repair covered, premium up for future days) or pay out of pocket under the deductible. Repairs are posted before this decision. Show the resulting cash, outstanding debt and next Random Day premium for each option, including the default. A claim pays down debt before returning cash.
- **Garage saves.** Refresh the Garage when another tab saves. Check the current balance and ownership before buying and add commute earnings to the latest savings. Upgrades bought during a run apply on the next eligible start. If storage fails, keep progress in the current tab and warn the player that reloading will lose new changes.
- **Garage upgrades.** Spend saved earnings on a 407 transponder, Presto autoload, a Costco membership or a used hybrid. These apply to Random Day. After the third impact, the GO train costs $3.30. Presto autoload saves the three-minute reload delay. The [TTC reader](../006-ttc-sardines/spec.md#us4--tap-sit-get-off--p2) has separate fare rules. Winter tires belong to the proposed seasonal handling work.
- **The receipt is a bank statement:** starting balance, pay earned, every purchase and fine itemized, interest, ending balance, and one honest line (“Net worth change today: -$63.40 and 22 minutes”). Score blends money left, minutes lost and coffee remaining, so rich-and-late and broke-and-early are both valid strategies.
- No real-money anything. The only microtransaction joke allowed is the tip screen.

## Acceptance checks

1. With one heart left, miss the final hazard. Confirm a failed round, no clear bonus, and a transition to the next game.
2. At both 38 and 100 km/h, compare every impact against the table. Verify one charge per row and uninterrupted steering.
3. Try 1,000 codes. Confirm all density options occur, the same code produces the same layout and a simulated driver can find a collision-free route through every one. A driver holding the centre lane should not pass.
4. Confirm that timing out before the line fails, even with hearts remaining. Compare the HUD and receipt with the actual impact count.
5. Check desktop and phone controls. Read the punchline without losing sight of traffic. Pause during recovery and confirm the timers freeze.
6. Sign confusion: for 1,000 codes, confirm the target destination is always reachable from the starting lane, look-alike panels never make two lanes correct, and a wrong exit adds minutes and a receipt line but never a heart. The route number must distinguish similar destinations. Test icon-only navigation separately if added.
7. Lane widths: for 1,000 codes, confirm every width from 2–9 lanes occurs, mid-run squeezes and openings always leave a reachable route, and the road stays legible in a narrow desktop window.
8. Future seasonal driving checks. Confirm each theme changes palette, obstacle mix, handling and commentary together, and the same code always reproduces the same theme.
9. Gas: confirm cheap-vs-fast station choices trade minutes against dollars on the receipt, the range estimate never strands the player without warning, and running dry costs minutes but never a heart or the whole day.
10. Money: for each starting wallet, confirm a full commute is always completable (free slow options never lock), unaffordable purchases grey out instead of silently failing, debt and interest appear on the receipt, and earnings, prices and upgrades persist correctly between days.

## Standalone 401 playtest · Dec 25

Baseline on the previous 350 m road at `f7208f1`. The longer roads generate new layouts for existing seeds.

**Kennedy 379.** In Chromium at 1200 × 675, 480 × 760 and on an emulated 1280 × 800 touchscreen laptop, the destination and number were readable. At 38 m on practice seed `500007`, the gold border shows the car under Kennedy. The strip below shows an X in that same lane. Both are accurate. The car needs to dodge right for traffic at 49 m, then return left for the opening at 75 m and the split at 82 m.

**Recovery.** Coasting into the first car cost one heart and dropped speed from 88 to 48.4 km/h. The dash showed −40. A steering tap still moved the car a full lane during the 0.6 s recovery. Coasting brought speed back to 88 km/h by 73 m, in time for the same exit.

**Timing.** On 1,000 standalone roads, the preceding row blocked the destination lane while the signs were up at 1,475 of 2,000 splits. The [commute test driver](../../tests/commute.test.cjs) follows the planned gaps. These runs used practice seeds `500000`–`500999`, full throttle, 60 updates per second and no horn. The driver always held the exit lane through the split.

| When the driver starts reacting to the next visible row or cut-in signal | Delay | Runs with three hearts and both exits |
| --- | ---: | ---: |
| Wait for the split to pass | 250 ms | 1,000 |
| Wait for the split to pass | 400 ms | 553 |
| Read the lane strip while holding the exit lane | 400 ms | 1,000 |

All 447 first impacts in the middle run came on the first row after a split. At 138 km/h, the shortest 18 m from split to traffic takes 0.47 s. The strip can show that traffic 7 m earlier, giving up to 0.18 s more to plan. The simulation measures timing with a known route. Christine’s playtest will tell us whether the cues make that sequence clear.

**450 m retest.** Repeating the 400 ms test after the split on the same 1,000 seeds produced 1,000 clean finishes with both exits. The shortest gap after an exit is now 27 m, about 0.70 s at full speed. In that version, replay `500007` started with six lanes, opened a seventh and included a phantom jam at 104 m and a loose mattress at 282 m.

### 750 m playtest

For codes 261001 through 262000, a simulated player waited 400 ms after seeing each row or cut-in signal and held the chosen lane through each split. All 1,000 roads had a clean route through both splits at cruising speed and again at full throttle. These timings exclude the instruction card and exit challenge.

| Input | Median drive | Observed range |
| --- | --- | --- |
| Steer only | 30.55 s | 28.63–30.68 s |
| Hold gas and steer | 19.78 s | 19.78–19.90 s |

The same 1,000 seeds drew 234 Blinker Tax, 243 Blinding Lights, 226 Canadian Standoff and 297 ordinary finishes. These counts describe the sample. The game draws independently for each road.

In Chromium, the standalone 401 button led to each challenge with a fixed test seed. Keyboard controls cleared the mirror at Morningside. Touchscreen controls opened Warden with a honk and Keele with a held signal. A separate test covered crossing five lanes to reach the ramp before Daily continued to cameras. The [highway tests](../../tests/highway-chaos.test.cjs) also check missed actions, wrong lanes, pause and one-time penalties.

## Decisions for review

**Boss playtest.** Christine found the distant ramp confusing and the original bosses too passive. Try steering through two gaps, then crossing a visible finish line. Keep the wider roads and add an Ontario one-more-lane joke when a lane opens.

**Lane limit.** Christine raised the maximum from seven to nine and asked that nine lanes be rare. Try one nine-lane stretch in about 50 drives.

**Exit bosses.** Christine chose Blinker Tax, Blinding Lights and Canadian Standoff. Christine requested a guaranteed boss on the third standalone drive. Keep the 70% draw for earlier drives and Daily. The new checkpoint playtest supersedes the original six-second timer.

**Approved direction · Dec 25.** Christine wants longer drives with 2–7 lanes, more random obstacles, no labels over drivers and no Daily difficulty ramp for now. Christine found the 450 m pass too short. Try 750 m with a 33-second deadline, keeping the spacing and adding more traffic. The three-second cap on driving after the last heart is a playtest setting to keep idle commutes short.

A third hit still lets you play the remaining rounds. Do the impact penalties, lane warnings and recovery times give enough room for another attempt?
