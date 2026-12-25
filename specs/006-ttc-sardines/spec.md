# 006 · TTC Sardines

**Playable · December 24, 2026**  
[Implementation plan](plan.md) · [Tracker](tasks.md) · [Current game](../../toronto-traffic-tycoon.html)

The doors open at Bloor–Yonge. There's exactly enough room for you. Unfortunately, you brought a backpack.

**Get yourself and your bag into the striped pair of floor spaces before the doors shut.** You can slip through the doorway sideways, but the last turn is the punchline. A perfectly ordinary backpack has become the largest object on the TTC.

TTC Sardines takes the [High Park crossing](../001-commute-microgames/spec.md#us2--five-different-reflexes--p1) slot in Daily Commute and Random Day. Keep five games. The goose keeps two seats and makes eye contact. Start with 12 seconds and test shorter clocks before changing the default.

## Special commute codes on the title screen

Open **Game Modes** to play any single game directly. Choose 401 Express, Parking, Coffee Run, Speed Camera Hell, TTC Sardines, Union Sprint or [Gas Run](../002-driving/spec.md#us10--gas-prices-the-other-gta-sport-player-feedback-dec-24). The commute modes and Coffee Rush have their own group. A single game ends after that challenge and leaves Garage savings alone. Replay repeats it and New Run deals another of the same game where the content varies.

Open **Replay Codes** for today's number, manual entry and [example replays](../../README.md#share-or-replay-a-commute). Selecting an example fills the field. Show the run length and first stop before Play Code starts it. Only show shareable codes on results when entering the number will restore that mode. Keep old numbers playable.

| Code | Opening challenge | Run |
| --- | --- | --- |
| 500000 | Parking at Downtown Green P on Boxing Day | Five stops |
| 500005 | Bloor–Yonge with the backpack | Five stops |
| 500006 | Presto tap at St George | Five stops |
| 500017 | Catch the Barrie train in [Union Sprint](../007-union-sprint/spec.md) | Five stops |
| 900000 | Card declined at the drive-thru | Coffee only |

Check that all five fit without scrolling in portrait and landscape. If a change to the shuffle or challenge deck moves a featured stop, update the code, its label and the replay guide together.

## US1 · Get on the train

I want to see why I don't fit and fix it with one thumb.

- **Preview · 2 seconds.** Show the actual crowd, the two striped spaces and the player on the platform. The caption reads **GET IN!** A small diagram shows the bag swinging from the player's right side to behind them. Nothing moves on the board yet.
- **Board · up to 12 seconds.** Two adjacent squares move together. The commuter in the yellow cap occupies one square. The matching backpack occupies the other. A short strap joins them. Each direction moves both one square. **TURN** pivots the bag a quarter turn around the commuter, clockwise with Space and counterclockwise with Shift+Space (two curved-arrow pads on touch). A persistent ghost outline always shows where the bag will land on the next turn in the last-used direction, so the puzzle is the crowd, not the controls. You can turn on the platform, in the doorway or inside the car.
- **Find room.** Both squares must land on free floor. People, bags, poles, walls and the edge of the board block a move. Show a brief X and a squash at the blocked square. Keep the original position and let the player try again immediately. No charge for a blocked move.
- **Fit.** Cover both striped squares in either order to board instantly. When only one fits, leave the other outline visible and flash the strap. No confirm button. Standing inside the train elsewhere still leaves you in the way.
- **Last call.** At three seconds, show big 3, 2, 1 numerals above the door and inward arrows on the jambs. Keep the whole opening usable until zero. At zero, the doors shut and the next train sign flips to **DELAYED**. A valid fit at the deadline wins.
- **Payoff.** The usual result card carries the joke and automatically advances. A shuffled run continues if there are rounds left. After the final round, a successful park triggers the [pillar reminder](../003-parking/spec.md#playtest-rulings) before the disaster card.

| Action | Keyboard | Touch |
| --- | --- | --- |
| Move one square per press | Arrows or WASD | Four direction pads |
| Swing bag once | Space clockwise, Shift+Space counterclockwise | Two TURN pads with curved arrows |
| Pause and resume | P or Escape | Pause and Resume |

No simultaneous presses or held input needed. Pause freezes the crowd, warnings and countdown. Resuming requires a fresh press. Outline the player, draw diagonal stripes on the target, and show a curved arrow toward the bag's next square. Pair every warning with a shape or number so the round works silently and without colour cues.

## US2 · Read the crowd

I want to spot a way through, then feel clever for taking it.

| Rider or object | What I see | What I can do |
| --- | --- | --- |
| Door philosopher | Headphones on, directly in the middle of the doorway. “I'm getting off in 14 stops.” | Line up with a clear side and turn my bag so it follows me through single file. |
| Backpack commuter | A huge pack sticks into the aisle. A dotted outline and arrow announce its return. | Wait for the rider to pull it in, or take a longer path if available. |
| Pole | A silver pole with a ring at its base. | Leave room for the bag to swing when I turn. |
| The seated crowd | A row of faces looks up together each time I bounce. | Read their silhouettes as fixed blockers. Their reactions never move a square. |
| Manspreader | One rider, two seats, knees in the aisle. | His knees block one extra square. Nobody says anything. |
| Seat sleeper | Lying across three seats, coat as blanket. | Fixed blocker row. The announcement asks him to move. He does not. |
| Hockey bag | A bag the size of a person, owner standing proudly beside it. | Two-square blocker that never tucks away. |
| Pearson family | Four suitcases and a stroller near the door. | A wall with a gap that shifts when the stroller rocks, telegraphed like the swinging pack. |
| Greg | Trench coat, three heads, one seat. | Occupies one square and blocks three. "WE ARE ONE PASSENGER." |
| The goose | Seated, two seats, eye contact. | Never moves. Never blinks. The mascot rides free. |

Start with one moving pack at most. It sticks out for 1.5 seconds and tucks away for 2.5 seconds, repeating from the start of play. Show the dotted warning during the final 0.75 seconds of each open interval. If either player square is in its way, the rider keeps the pack tucked for that entire blocked interval. No eviction, surprise spill or damage. The player can finish crossing at their own pace.

Vary the doorway, pole, free aisle and target by commute code. Try **Bloor–Yonge** for a single-file squeeze, **St George** for a turn around a pole, and **Union** for a suitcase crowd with a longer way round. Rare station events, dealt by code and previewed: **Eglinton Crosstown**, where the train never arrives and the win is giving up gracefully and taking the shuttle bus; and **signal problems at track level**, where the door countdown freezes and unfreezes twice while an announcement apologizes. These are fictional layouts. Keep each board visible in full, with at least one tested route and room to recover from a wrong turn.

## US3 · Get the last laugh

One boarding attempt gives one round result. Reuse the commute's streak, bonus and delay rules. Boarding is free unless you choose a paid Presto tap. Waiting always works, even with an empty wallet.

| Outcome | Visual beat and caption | Commute effect |
| --- | --- | --- |
| Both squares fit | Everyone slides an inch away. **YOU'RE IN. DON'T BREATHE.** | 1/1, one hit and the usual clear bonus including time left. |
| Only one square fits at zero | The rider pulls the bag back as the doors shut. **YOUR BAG WILL TAKE THE NEXT ONE.** | 0/1, one miss, five coffee lost and six minutes total. |
| Other timeout, including idle | The person blocking the door waves from inside. **NEXT TRAIN IN 2 MINUTES. STILL.** | Same single miss and delay. No further charge. |

The receipt should read **TTC SARDINES 1/1 PASS** or **TTC SARDINES 0/1 MISS**, with a short wallet note for the outcome. Failing never ends the commute early.

## US4 · Tap, sit, get off · P2

**Presto beat.** On roughly one round in four, boarding starts with a tap: press Space as the card crosses the reader. Clean tap, green check. Rare failures, previewed by the reader's colour: insufficient funds (pay the fare from the wallet or take the delay), double-tap charged twice (receipt argues about it), or the reader beeping red for no reason while the door countdown runs. A fare inspector event checks exactly one rider: you, the only person who paid.

The tap window runs from 0.45 through 1.05 seconds of active play, inclusive. The door clock keeps running. Ordinary and inspector taps are free. The fictional low-balance fare is $3.25. A double tap costs $6.50. A missed or skipped tap leaves the gate closed until 1.5 seconds into the round, with no extra charge or missed-round penalty.

**Seat opens.** One in four Bloor–Yonge deals offers the seat bonus. If the fit lands with at least three seconds left, you win the musical chairs for +100 points. **YOU GOT A SEAT. AT BLOOR.**

**Exit variant (later).** Get off at your stop through the same crowd, bag first, while the door philosopher refuses to move. Same board rules, reversed goal.

## Acceptance checks

- [x] A solver proves every dealt board solvable: for 1,000 codes, a winning input path exists within the countdown at realistic input speed, including the swinging pack's timing.
- [x] Verify the ghost outline always matches the next turn's landing square in both directions, and blocked turns change nothing and cost nothing.
- [x] Verify one outcome per round, the deadline tie wins, pause freezes the countdown and crowd, and the receipt line matches the result.
- [x] Exercise every rider type, station event and Presto failure; verify each is previewed or telegraphed and none can make a board unsolvable.
- [ ] Playtest 9, 10 and 12 second countdowns. Keep the shortest that still feels like a puzzle instead of a panic.

## Playtest before tuning

1. Show a new player the preview on a phone. Can they point to both target squares and predict where TURN will put the bag?
2. Watch the first blocked turn. Does the player immediately change position or keep mashing TURN? Ask whether the existing ghost outline showed the next landing square clearly.
3. Compare a static crowd and the same crowd with the swinging pack. Keep the moving rider only if timing the gap feels satisfying and the warning reads clearly.
4. Try a deliberate near miss. Does the bag joke land, and is the reason for the miss clear before the result disappears?
