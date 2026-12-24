# 007 · Union Sprint

**Playable in Random Day · Tuning open · December 24, 2026**
[Tracker](tasks.md) · [Play the current build](../../toronto-traffic-tycoon.html)

Your GO train is about to leave. The platform number appears at the last possible moment, because that is how Union Station works. Sprint through the concourse, dodge the suitcases, and get through the right door before it closes. Approved by Christine, Dec 24, 2026.

**Union Station Panic · Approved expansion, December 24.** Give me enough time to think *I can definitely grab a sandwich*. Then flip the board while I'm waiting for the hash brown.

This includes the approved design and follow-up work. The clock, prices, probabilities and rewards are playtest values. The station layouts, fares, inspection rules and delays are fictional. Start with the departure board, a moving crowd, one food counter and a reader. Keep the longer event list and Union Rush as follow-up work.

**First playable build.** Try `500017` for Barrie or `500644` for a sandwich with a hash-brown delay. Random Day deals either Union or Sardines as one of five stops. Try hold-to-run grid controls and one 47-minute delay on a miss. Daily Commute stays unchanged pending review. York Concourse has the core crowd, a fan and a sprinter. The rest of the commuter list, station layouts and events, Union Rush and persistent achievements follow separately.

**Clock trial.** The original 20-second design appears in the example below. This build tries 15 seconds with the announcement at 12–8 seconds remaining. Across 126 Union days in codes 500000–500249, the longest idle runs at 60 Hz took 89.5, 94.5 and 99.5 seconds with 15, 20 and 25 seconds respectively. A miss shows its result for 1.15 seconds. Across 1,000 deals the solver waited half a second to read the board, then used one input per quarter second. The tightest successful route had 2.75 seconds left. First-time player feedback is still needed.

## US1 · The platform reveal · P1

I want the panic of the board flipping to my platform with everyone moving at once.

- The round opens in the concourse under the departure board. My train shows "BOARDING SOON" and a 15-second trial countdown. The platform is blank.
- Before the reveal I can scout a shortcut, gamble on a staircase, tap my card or buy food. I can always leave a queue. Boarding stays closed until the announcement.
- With 12 to 8 seconds left in the trial, the board flips and the crowd surges. The code determines the timing. Flash **PLATFORM 12. RUN.** A chime is optional. Keep the destination, departure time, current platform and tap status pinned above the crowd, even while ordering.
- Four doors sit across the top. Match the platform **and** destination. Mark the correct one with a number, arrow and glow. The others can include a train going the wrong way, **NOT IN SERVICE** and Greg holding a handwritten sign upside down.
- The board can show near-identical departures. A crowd can obscure the big board. The PA can cut out at **ATTENTION PASSENGERS... KSHHHHH**. The pinned ticket always tells the truth.
- Reaching the correct door at or before zero wins. Early arrivals earn seat points. A photo finish earns a special animation and achievement, so waiting at the door never improves the score.
- If the countdown ends first, the doors close in my face. "NEXT TRAIN: 47 MINUTES." The delay lands on the receipt.

### One possible run with the original 20-second clock and follow-up events

| Left | What happens | My choice |
| --- | --- | --- |
| 20 s | LAKESHORE WEST · BOARDING SOON | Tap now or head straight for breakfast. |
| 16 s | PLEASE STAND BY | Order the sandwich. What could go wrong? |
| 14 s | JUST WAITING ON YOUR HASH BROWN | Stay for the sprint boost or leave the paid order. |
| 13 s | PLATFORM 9 | Cut across the concourse behind a suitcase. |
| 8 s | PLATFORM 9 → 21 | The crowd reverses. Take the side stairs. |
| 4 s | FINAL CALL · NOT TAPPED | Detour to the last reader or risk inspection. |
| 0 s | Doors close | A foot across the correct threshold counts. |

## US2 · The concourse is an obstacle course · P1

I want the crowd to be the level, not decoration.

| Obstacle | Behaviour | Line |
| --- | --- | --- |
| Suitcase dragger | Walks slowly, suitcase trails one square behind and swings on turns | The suitcase has its own itinerary. |
| Stair stopper | Stops dead at the top of the stairs to check their phone | They have seen the platform. They will not move. |
| Coffee carrier | Carries a tray of four; bumping them spills, costs points and dignity | Four coffees. Zero awareness. |
| Counterflow commuter | Walks straight at me, does not yield, eye contact the whole way | A game of chicken. They are winning. |
| Tour group | A slow blob of six moving as one organism | The group moves at the speed of its most confused member. |
| Busker | Stationary, radius of appreciative onlookers blocks a lane | Lovely. In the way. |
| Greg | Three raccoons in a trench coat posing as station staff. Points the wrong way or holds a fake platform sign. | Greg is also lost. |
| Bay Street sprinter | Overtakes in a straight line after a visible lean. | Late for a call about punctuality. |
| Pearson family | Four suitcases and a stroller swing wide around corners. | International departures. Local consequences. |
| Escalator couple | Stand side by side and leave the stairs clear. | Together through thick and thin. |
| Sudden stopper | Phone lights up a beat before they stop. | Just checking the group chat. |
| Leafs fan | Changes direction after raising a scarf. | Rebuilding since the last platform. |
| Consultant | Drifts sideways on a Teams call. | Can everyone see my screen? |
| Local | Slips through a marked shortcut. Follow before the gap closes. | Knows a guy who knows a corridor. |
| Confident tourist | Leads a pack toward a clearly labelled wrong train. | Has a map. It's upside down. |
| Freelance goose | Walks through a gap and boards ahead of the queue. | No ticket. First class. |

- Proposed controls use arrows, WASD or four touch pads. Tap to step, hold to run. Use Space or the labelled action pad at counters and readers. Let go to stop. A bump costs a beat. One collision causes one stumble, with time to steer clear before another can count.
- Every dealt concourse is solvable: a clear path exists at realistic input speed, proven by the same solver approach as spec 006.
- A late reveal needs a shorter route or lighter traffic. Reserve the fastest, densest crowds for earlier announcements. Signal turns and lane closures before they happen. A player should be able to learn each commuter's habits on replay.

## US3 · Presto, stairs, and the last ten metres · P2

- **Presto tap.** Pass readers on the way in and near the stairs. About one round in three also has a fare gate with a timed reader. See US6 for forgetting, paying and inspection.
- **The stairs.** The final stretch is a staircase. Alternating Left/Right climbs fast; mashing one side trips me once. The stair stopper spawns here.
- **Door philosopher, returning.** Roughly one round in five, he is standing in the train doorway again. Squeeze past him for the win; he does not move. "HE LIVES HERE NOW."
- **Final five seconds.** Enlarge the countdown, quicken the running animation, slosh any lidless coffee and start the doors sliding. Keep the full opening usable through zero. A slight zoom must keep the route and ticket visible. Play slow motion only after a successful photo finish.

| Time left on boarding | Outcome |
| --- | --- |
| At least 5 s | +100 and a window seat. **WINDOW SEAT. QUIET ZONE. BLISS.** |
| 2 s to under 5 s | +50 and an actual seat. |
| 0 s to under 2 s | Standing room. **YOU RAN FOR A TRAIN THAT ISN'T LEAVING.** |
| Under 0.5 s, including a tie | Also award the photo finish. The backpack catches in the door. **YOUR BAG IS GOING TO KITCHENER.** |

**Wrong door vs wrong train.** Walking into a wrong entrance costs a beat and shows the destination. Let the player back out immediately. At a real wrong train, only a separate, clearly labelled **BOARD [destination]** action commits to the detour. A held movement key or earlier tap can never accept it. A fake door cannot be boarded.

## US4 · Where it fits · P1

- Union Sprint joins [TTC Sardines](../006-ttc-sardines/spec.md) as the Transit Hell pair. Include it in Random Day. Proposed rotation gives one transit round per five-stop run. Daily scheduling remains open.
- The receipt records the intended and actual destinations, platform changes, seconds to spare or delay, spills, orders, fare, reload and inspection outcome. Charge each transaction once. A wrong train adds 25 minutes. A miss shows **NEXT TRAIN IN 47 MINUTES**. Use one delay per outcome, including any shared miss penalties. A late inspection cannot turn a successful boarding into a missed train.
- Themes from spec 005 carry through: Night Shift concourse lighting, Lake Effect slush tracked in by everyone's boots.

### Example incident report

```
UNION STATION INCIDENT REPORT
Destination              Burlington
Platform                     9 > 21
Actual destination           Oshawa
Breakfast sandwich           -$6.00
Coffee left at counter       -$2.00
Presto reload               -$20.00
Inspection fine             -$35.00
Wrong train                 +25 MIN
TOTAL CASH SPENT             $63.00
YOU COULD HAVE WORKED FROM HOME.
```

This player reloaded but forgot to tap. A reload alone never counts as proof of payment.

## US5 · Can I still grab food? · P1

Show the price, expected wait and effect before I order. Space or **ORDER** pays once and starts the wait. The clock keeps running. Move away to abandon the order and its benefit. Keep the charge on the receipt. Hand over the food automatically when ready. Passing a counter never buys anything.

| Food | Price | Wait | Effect on pickup |
| --- | ---: | ---: | --- |
| Coffee | $2 | 1 s | Restore 15 coffee, capped at 100. |
| Breakfast sandwich | $6 | 2 s | Temporary sprint boost with a visible expiry. |
| Jamaican patty | $4 | 1.5 s | +100 points. |
| Poutine | $12 | 3 s | +250 points and slower movement. |
| Airport-priced salad | $19 | 2 s | **FINANCIAL REGRET.** The price is the joke. |
| Free sample | Free | 0.5 s | A small surprise fixed by the commute code. |

Deal at most one food complication per order. The hash brown adds two seconds. The raccoon tip terminal from [Coffee Run](../004-coffee-run/spec.md) offers a clearly marked skip. Order 87 gets called while I'm holding 78. A lidless coffee can spill on a sharp turn. If boarding starts, keep the platform alert above the order and show **WAIT OR WALK AWAY**. A player who skips food can always win.

## US6 · Did I tap? · P1

- Show an empty card and **NOT TAPPED** at the start. Use Space or **TAP** beside a reader. At the timed gate, press as the card crosses the reader. A check and **PAID** confirm success. Give one visual reminder near the final stairs. Never force a confirmation screen.
- Low balance offers **RELOAD** or **KEEP MOVING**. Autoload handles the balance where the existing garage upgrade is active. Recheck the tap after a manual reload. A broken reader flashes an X and points to a working one. A forgotten wallet starts a short pocket search that I can abandon.
- A successful ride posts one fare. Only the announced double-tap variant can charge twice. Show both charges and a dispute line. Holding the button, pausing or revisiting a paid reader cannot duplicate a debit.
- I can board without tapping. A seeded inspection may follow. **PROOF OF PAYMENT, PLEASE.** Give me two seconds to search pockets using the directions or matching touch pads. A valid transfer clears the check. A loyalty card, parking receipt or empty pocket buys a joke and another try while time remains. Only an unsuccessful inspection posts the fictional fine. No inspection or a valid proof means no fine.
- Freeze the boarding result and margin before inspection. The inspection clock pauses on focus loss, advances automatically on timeout and never consumes a second round or life.

## US7 · Which way is York Concourse? · P2

Choose a layout by code. York has open space and huge crowds. Bay has tight corridors and competing signs. The food court has tempting shortcuts. The PATH can loop back to **WELCOME TO UNION STATION. AGAIN.** Construction adds temporary walls. The arena exit sends fans against the flow.

```
← PLATFORMS 3-13      → PLATFORMS 14-27
↑ VIA RAIL            ↓ TTC
← THE PATH            → FOOD COURT
                 GREG → SOMEWHERE
```

At every fork at least one official sign tells the truth. Give Greg's cardboard a crooked edge and handwriting. After a loop, point out the exit. Use a number, an arrow and a crossed-out old platform for reroutes. Keep them readable without colour or sound.

### Station-wide disasters

Deal zero or one per run through the station. Each row below counts as one event, including linked announcements. Ordinary passengers can still get in the way.

| Event | What changes |
| --- | --- |
| Platform change | Cross out the old number. The crowd reverses. Rarely the board changes twice. |
| Leafs game just ended | A wave of fans pours through a marked side entrance. |
| Escalator out of service | Show the detour and start the alternating stair climb. |
| Signal problems | The departure moves back. Suddenly there's time for a snack. |
| Train now on time | A temporary delay vanishes mid-order. Keep a fair route from the counter if I leave immediately. |
| Short train today | Only marked doors open. Show closed cars before I choose a staircase. |
| Construction forever | Barricades close the usual shortcut and a detour sign appears. |
| Two trains, one platform | Match the destination on two different doors sharing the same platform number. |
| Bus replacement | Change the ticket to **SHUTTLE** and route me to the terminal instead. |
| The herd is wrong | Most commuters follow the confident tourist. The departure board stays correct. |

**Fair reroutes.** After each change, allow time to read it and recover from the old entrance, including a mandatory climb or gate. Never change the target after boarding. If a change would trap a player who followed the last correct sign, use a different event. The test driver gets no advance knowledge of the next announcement.

## US8 · Union Rush · Standalone follow-up

Catch as many consecutive departures as possible. Start with three lives. A missed train or committed wrong train costs one life and breaks the streak. An inspection or bump never takes a life. Keep the best streak. Advance automatically until the third loss. Keep Rush spending separate from commute savings.

| Level | Situation |
| ---: | --- |
| 1 | Quiet Sunday morning |
| 2 | Regular weekday |
| 3 | Morning rush hour |
| 4 | Friday afternoon |
| 5 | Leafs game |
| 6 | Concert just ended |
| 7 | Snowstorm |
| 8 | Long weekend |
| 9 | Multiple platform changes |
| 10+ | **ALL TRAINS BOARDING SIMULTANEOUSLY** |

At the final tier, vary the concourse and destinations while keeping one reachable connection. Difficulty comes from reading the crowd and choosing a route.

## US9 · Stories worth sharing · Follow-up

Show earned badges on the result or receipt without delaying the next round. Count a completed outcome once. Keep cumulative goals across visits.

| Achievement | Trigger |
| --- | --- |
| Union Station Graduate | Catch ten trains. |
| Financially Irresponsible | Spend at least $30 in the station before boarding. |
| Priorities | Miss the train with a paid food order still pending. |
| Professional Commuter | Board paid, carrying coffee, with at least five seconds left. |
| Trust Issues | Board correctly during The Herd Is Wrong. |
| Accidental Tourist | Board three wrong trains. |
| PATH Survivor | Escape a PATH loop. |
| The Toronto Experience | Miss after a platform change. |
| Greg's Favourite | Follow Greg's false directions on three visits. |
| Photo Finish | Board correctly with under half a second left. |

## Acceptance checks

- [ ] Replay the same code and choices. Reproduce the board flips, layout, crowd paths, food complication, reader and inspection. Skipping food cannot reroll a platform.
- [ ] Across 1,000 codes, prove a route using only revealed information, with a quarter second per input and time to read each update. Cover the latest reveal and the densest crowd separately. Include a no-purchase route and recovery from each previously correct entrance.
- [ ] Test every disaster, including a double change and a delay withdrawn during pickup. Check that the clock, ticket and arrows agree on a 320 px phone, without audio or colour.
- [x] Verify that leaving a paid order costs exactly its price and gives no benefit. Picking it up once grants exactly its listed effect. An announcement stays visible during both actions.
- [x] Exercise tap, skip, failed reader, autoload, manual reload, duplicate input, valid transfer and inspection timeout. Check the wallet for one charge per transaction and no accidental fine.
- [x] Enter a wrong door, recover and win. Deliberately board a wrong train and check the single detour delay. Test correct boarding at zero and immediately before and on 0.5, 2 and 5 seconds.
- [ ] Pause or lose focus while ordering, running, climbing and searching pockets. Freeze every clock and resume without a stale press. Verify keyboard and one-thumb play offline.
- [ ] Check the receipt against actual purchases, spills, platform changes and final outcome. Confirm no duplicate penalty or lost round after an inspection.
- [ ] Compare 15, 20 and 25 seconds with first-time players. Measure the full idle run against [001's under-90-second target](../001-commute-microgames/spec.md), including a gate, inspection and parking recall. Keep existing featured codes playable.
- [ ] In Union Rush, test the third loss, best streak, final tier and isolated wallet. Exercise each badge trigger and check that a single result never counts twice.

## Decisions for review

1. **Schedule.** Rotate Union Sprint with Sardines by date, add a sixth round on transit days, or keep it in Random Day only? The proposed rotation keeps five stops.
2. **Movement.** Use a grid with hold-to-run or free movement with a sprint button?
3. **Miss.** Continue with a single 47-minute delay or end the commute? Continuing preserves the five-stop guarantee in 001.
4. **Clock.** Does the 15-second trial leave enough time to try food and learn the stairs?
