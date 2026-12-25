# 004 · Coffee Run — Double Double Trouble

**Playable · tuning open** · [Play offline](../../toronto-traffic-tycoon.html) · [Plan](plan.md) · [Tasks](tasks.md) · [Commute](../001-commute-microgames/spec.md) · [Wallet](../002-driving/spec.md)

Press **C** for one Quick Coffee visit or **H** for Coffee Rush. The deck contains 20 standard challenges and five special events. Choose **DECLINED** on the title screen or enter `900000` for the five-tap card reader. Enter `900987` to see Greg at the handoff. Both codes start one visit. Use **H** to start Rush and **Replay** to repeat that shift from visit one. [Decisions for review](#decisions-for-review) records the player’s direction and remaining tuning questions.

[Coffee Rush redesign proposal and concept art](#proposal-for-review--coffee-rush-from-the-customer-side) · For review only

## The visit

You pull up for a $2 coffee. The raccoon swivels the terminal around. The smallest suggested tip is 100%. You spot **NO TIP** just as he holds up a photo of his children. You press Down. He looks straight at you and slowly shuts the window.

**One visit, one surprise, one result.** Keep that rhythm in Daily Commute, Random Day and Quick Coffee. Even a spectacular failure should make the player want to see what happens at the next window.

| Beat | What the player sees and does |
| --- | --- |
| Pull up · [Instruction time](../009-instruction-timing/spec.md) on the first Rush visit only, or before each standalone or commute stop | The queue rolls forward. The employee waves. Preview the action and relevant controls. Keep the answer hidden until play starts. |
| React · varies by card | Reveal the challenge and start its clock once the action becomes available. [Timing rules](plan.md#timing) give each skill a separate limit. |
| Payoff · 0.8 s | Lock the outcome immediately. Show the physical consequence, the employee's expression and the actual reward or loss. |
| Result · 1.65 s or 0.7 s in Rush | Keep the punchline and receipt above the counter. Show points or a lost life in the same view. Advance automatically, including after a timeout. |

## US1 · Remember the employee · P1

I want to recognize who is working the window and wonder what they'll try this time.

| Employee | Silhouette or prop | More likely to deal |
| --- | --- | --- |
| Regular | Red cap and headset | Any standard challenge |
| Trainee | Oversized name badge | Wrong drink, swapped cups |
| Manager | Clipboard | Tips, upsells |
| Night Shift | Sleep mask pushed up | Card reader, stirring |
| Speed Demon | Racing goggles | Flying cups and lids |
| Franchise Owner | Tie and tiny briefcase | Exact change, extravagant tips |
| Greg | Trench coat, three heads, one name badge reading GREG | Wallet, donut and heist-adjacent cards |

The regular waves on arrival, checks an imaginary watch if I hesitate and points at the relevant control area in the last second. Never reveal which choice wins. A success earns a dance. A miss earns a long stare. A big tip produces dollar-sign eyes. A prize win devastates the cashier. If I ask for the manager in a gag, the same raccoon ducks down and returns wearing a manager's hat. At $0, he offers a cardboard IOU sign.

Give each card a distinct on-screen win and loss. Keep the employee and their props clear of the moving targets.

Greg is three raccoons in a trench coat and, legally, one employee. He appears on roughly one visit in ten, replacing the regular. One raccoon wears the cap and headset. Two smaller faces peek through the lapels. Their eyes wander independently and their paws stick out at different heights. Greg insists on the fiction. "WE ARE ONE EMPLOYEE." "GREG HAS WORKED HERE FOR YEARS." "PLEASE DO NOT COUNT GREG." Asking Greg for the manager makes him duck down and return noticeably taller, wearing the manager's hat on the top head. A big tip makes all three heads produce dollar-sign eyes at slightly different times. Once the card is dealt, Greg uses the same rules, timing and correct answer as any other employee. The receipt lists him as "Greg (1 employee)."

## US2 · Deal a different skill each visit · P1–P2

I want to know what to do at a glance, even on my first visit. Cards 01–06 build on the current game. Cards 07–20 are new. The last column gives the visible consequence and the outcome category used in US5.

| # | Command | How to win | If I miss |
| --- | --- | --- | --- |
| 01 | Order up! | Copy four arrows in order before you forget them. Unfinished arrows fade. Hockey orders and Rush after six wins use five arrows. Each needs a fresh press. | Gravy in a cup · Wrong order |
| 02 | Tip the least! | Pick the smallest amount or stop the custom meter in its marked range. See US3. | Cashier celebrates · Service delay |
| 03 | Catch both! | Steer under each shadow. The second cup lands on the opposite side. | Lap latte · Spill |
| 04 | Brake! | Press Space so the car stops between the painted lines. Show the projected stopping point on slippery pavement. | Bumper espresso · Disaster |
| 05 | Card declined! | Tap Space five times. Each tap lights a segment and makes the terminal shake harder. | Terminal eats the card · Service delay |
| 06 | Back it up! | Hold Down on BACK, release on BRAKE, stay off through STOP, then reverse again to reach the required distance. | Minivan kiss · Disaster |
| 07 | Where's my lid? | Press Space as the flying lid crosses the cup rim. | Coffee fountain · Spill |
| 08 | That's not mine! | Match the order slip to one of three drinks using Left, Up or Right. | Someone else's decaf · Wrong order |
| 09 | Decline the upsell! | Reject three offers in succession using the marked directions. Require a fresh press for each. | Breakfast for twelve · Wrong order |
| 10 | Exact change! | Help the cashier count change with two of three Canadian coins. Label the requested change separately from the $2 drink charge. Coins are toonies ($2), loonies ($1) and quarters (25¢) only; totals come from $1.25, $2.25 and $3.00, each with exactly one correct pair. Canada buried the penny. | Cashier counts out nickels · Service delay |
| 11 | Roll the rim! | Press Space to stop the marker in the prize zone. See US6. | Please play again · Prize miss |
| 12 | Balance it! | Use Left and Right to keep the tilt needle between the rails for at least 80% of the ride. | Four drinks, one lap · Disaster |
| 13 | Too much sugar! | Hold Space to pour. Release within the requested fill band. | Sugar with a hint of coffee · Wrong order |
| 14 | Stir it! | Alternate Left and Right six times. Repeating a side adds no progress. | Sugar iceberg · Wrong order |
| 15 | Cup swap! | Watch the marked cup through two visible swaps. Pick its final position after the reveal cue. | Decaf · Wrong order |
| 16 | Brace! | Hold Space before the front wheel reaches the marked pothole and keep holding until the car clears it. Releasing early or grabbing late spills. | Windshield latte · Spill |
| 17 | Pass the coffee! | Hold Space to extend the cup. Release when the passenger's hand overlaps the sleeve. | Passenger wears it · Spill |
| 18 | Save your wallet! | Hold Space to present it. Release after the paw starts reaching and before it touches the wallet. | Raccoon pockets $2 · Theft |
| 19 | Dodge the receipt! | Move between three lanes with Left and Right. Reach the single open lane in each of four waves of paper. | Buried in paperwork · Service delay |
| 20 | Last donut! | The box opens in one of three positions. Press the matching arrow (Left, Up or Right) before the rival paw arrives. Grabbing before the box opens misses. | Rival eats it while maintaining eye contact · Wrong order |

Use a visible centre mark for timing targets. A perfect timing result lands in the middle third of the valid window. For catching, centre both cups in the middle third of the tray. For balance, stay inside the rails throughout. For choice and sequence cards, finish correctly with at least 25% of the **actionable** time left and no mistakes. For dodging, make at most one lane change per wave. For reversing, finish before 90% of the action time has elapsed. Guarantee that a perfect result is possible in every layout.

Observation time is never part of the reaction budget, in any mode. On Cup Swap, the countdown starts only when the reveal cue asks for the pick; the two swaps play out first at a readable speed. On Balance, the 80%-inside-the-rails rule is the win and staying inside for the entire ride is the perfect; the result card says which one happened ("STEADY" versus "NOT A DROP"). No more than four of the twenty standard cards may be a single timed Space press, so the deck keeps its mix of choosing, sequencing, holding, steering and mashing.

## US3 · The tip terminal · P1

I want to beat the machine and see exactly how much my decision cost.

```text
┌────────────────────────────────────┐
│ TIP THE LEAST!             1.6 S   │
│          COFFEE  $2.00             │
│    200%        900%       100%     │
│   $4.00      $18.00      $2.00     │
│    [←]         [↑]         [→]     │
│           [↓] NO TIP               │
│    THE RACCOON IS WATCHING         │
└────────────────────────────────────┘
```

- Rotate between Normal (15%, 18%, 20%), Inflation (30%, 50%, 75%) and Toronto Rent (100%, 200%, 900%). Shuffle positions only before the choices appear.
- Some visits include **No Tip**. It always wins when present. Without it, the smallest displayed amount wins. Every layout has exactly one best answer.
- Emotional Blackmail adds the family photograph. The Manager adds a supervisor peering over the cashier's shoulder. Neither may obscure a price or input.
- Custom Tip is a separate timing variant. Stop a rising dollar meter in the striped low-tip band with Space. Show the amount and maximum before the meter starts.
- Charge exactly the amount selected, once. A wrong choice incurs the displayed tip and a service delay. Silence authorizes $0 in tips, but it is not free: a tip timeout incurs the service delay and the coffee arrives lukewarm (−5 coffee points), with the receipt line "JUDGMENT: FREE." Doing nothing must never beat deliberately picking the smallest tip. Ignore unrelated keys.
- On a $2 coffee, selecting 900% produces a $2 purchase and an $18 tip. The receipt totals $20. There is no flat tip or extra error fee.

> “900%? YOU JUST BOUGHT THE FRANCHISE.”  
> “NO TIP. HE WILL REMEMBER THIS.”

## US4 · Orders worth reading · P1

Show the order on the slip and reflect it in the art. A box of 47 donut holes overflows and sways on the balance card. Hot Iced Coffee has steam and ice cubes. The matching card must always have a unique answer identifiable by shape, label or count.

| Menu | Examples |
| --- | --- |
| Everyday | Double Double, Large Regular, Triple Triple, Iced Coffee, French Vanilla, Breakfast Sandwich, Ten Donut Holes |
| Questionable | Extra Large Small Coffee, Hot Iced Coffee, Decaf Espresso, 47 Donut Holes, Coffee With No Coffee, Six Cream Nine Sugar, One Individual Ice Cube, Yesterday's Bagel, Emotional Support Muffin, Family-Sized Hash Brown, The Usual on a First Visit |
| GTA specials | Brampton Breakfast, Markham Morning Rush, Mississauga Mega Meal, Scarborough Special, Bay Street Expense Account, 401 Survival Kit, Vaughan Mills Shopping Fuel, Pearson Airport Coffee |

## US5 · See the consequences on the receipt · P1

I want the cup, clock and receipt to agree with what just happened. Each visit charges $2.00 once. Standalone play uses a temporary wallet. Use the existing wallet's credit rules when short of cash. Show all prices in dollars and cents. When the visit ends, show the same visit points on the receipt and on the result board. Include the clear bonus once. Keep the end-of-run bonuses separate.

| Outcome | Coffee change | Extra minutes | Additional effect |
| --- | ---: | ---: | --- |
| Perfect | +20 points | 0 | Normal success and 150 bonus score |
| Success | +10 points | 0 | Normal success |
| Wrong order | −5 points | 2 | Show what actually arrived |
| Service delay | 0 | 2 | Only a deliberately selected tip can add a tip charge |
| Spill | −15 points | 2 | $4 cleaning |
| Disaster | −25 points | 4 | $8 cleaning |
| Theft | 0 | 2 | $2 missing cash |
| Prize miss | 0 | 0 | No prize |

These are percentage points of coffee, capped at 0–100. Perfect replaces the ordinary refill. Each visit records one hit or one miss. A miss breaks the streak and forfeits the clear bonus. **The table gives the total Coffee Run delay.** Do not add the shared missed-action and failed-round delays on top. A timeout uses the card's miss category unless the card specifies a fallback. Inactivity never selects an optional purchase, upgrade or tip. A tip timeout costs five coffee points and two minutes. The Mobile Order wait costs three minutes.

A full cup steams at 76–100%. Show a partially filled cup at 51–75%, a stained rim at 26–50%, the last few drops at 1–25% and an exhausted driver at 0%. Always show the numeric value. An empty cup never ends the day.

## US6 · Win something at the rim · P2

On card 11 the player controls the result. The commute code fixes the prize and the position of the striped zone. A hit reveals and awards one prize in addition to the normal success or perfect result. A miss unrolls a losing message. Other cards never award a rim prize.

| Prize | Receipt or score |
| --- | --- |
| Free Coffee | Refund the $2 base purchase once |
| Free Donut | +100 points |
| Office Hero | +$5 |
| Gas Money | +$10 |
| Highway Miracle | Apply up to $25 against one 407 toll in this commute, whether charged earlier or later. Show unused credit as expired at the end. |
| Golden Cup | +500 points |
| Grand Prize | Reveal a suspiciously small toy car on the result card |

> “PLEASE PLAY AGAIN.” · “PLEASE BUY AGAIN.” · “ALMOST FINANCIALLY STABLE.”

## US7 · Rare window disasters · P2

About one in ten commute or Quick Coffee visits replaces the standard card with **one** special event.

| Event | What happens | Resolution |
| --- | --- | --- |
| Raccoon Heist | Three raccoons carry a coffee, a wallet and a donut. Follow the wallet through a shuffle and pick its owner. | Correct pick saves it. Otherwise apply Theft. |
| Office Order | “Since you're already there…” Balance four drinks over a speed bump using the balance rules. | Deliver for +$3 or suffer a Disaster. Only a successful Office Order pays the delivery fee. |
| The Goose | A goose wearing the headset reaches for your coffee. Press Space to shut the window during the marked approach. | Save the coffee or take a Spill. |
| Mobile Order | Your order is ready in another town. Left buys a $2.00 replacement on top of the base drink. Right waits three minutes at no extra charge. | Both choices clear. Buying requires $4.00 in cash at the start of the visit. Timeout waits for free. |
| Broken Machine | Hold Space to fill, release to vent. Reach the fill line before the pressure needle hits the danger mark. | A full cup wins. Overflow causes a Disaster. Underfill at timeout is a Wrong order. |

Heist, Office Order and The Goose use the corresponding choice, balance and timing perfect rules. For Broken Machine, stay below the warning mark throughout to earn perfect. Mobile Order offers a trade-off with no perfect bonus.

## US8 · Seasons at the window · P2

A standalone code can add a matching rule variation to an eligible card. The current full commute uses the standard rules. Linking these variations to commute conditions remains a proposal. The [Look picker](../005-commute-themes/spec.md) changes scenery only.

| Theme | Variation |
| --- | --- |
| Winter storm | Frosted window, steaming drinks and a longer marked braking distance |
| Spring rain | Wet cups drift on the tray. Show the drift direction. |
| Summer | A melting iced drink moves the fill line slowly downward. |
| Night shift | A sleepy employee fumbles the handoff. Preview the slower hand movement. Keep the terminal readable. |
| Holidays | A gift box changes the weight distribution on the tray. Mark the heavy side. |
| Hockey night | A team order adds one arrow to the usual sequence, up to five. |

## US9 · Keep playing after the commute · P2

**Quick Coffee** gives one visit. Replay preserves the mode and starting code. New Run draws a fresh code. Typing a Rush code into Play Code starts Quick Coffee.

**Coffee Rush** starts with three lives. Every failed visit costs one life. A success adds to the streak. A miss resets the streak. The third miss ends the session and shows the best streak, saved locally. Use total successes to set the next difficulty band. Every tenth visit is a special event. Avoid consecutive identical challenges.

Rush speeds up after every three wins, even if a miss interrupted the streak. The shift determines how far each card moves from its opening time toward its fastest time.

| Wins | Shift | Time for Catch Both |
| --- | --- | --- |
| 0–2 | Morning shift | 3.25 s |
| 3–5 | Breakfast rush | 3.075 s |
| 6–8 | Understaffed | 2.90 s |
| 9–11 | Manager called in | 2.725 s |
| 12+ | Franchise collapse | 2.55 s |

The [plan](plan.md#timing) explains card-specific timing. Both standalone modes use temporary funds. Neither changes garage savings, insurance, owned upgrades or the next commute’s balance.

## US10 · Read the window on a phone · P1

```text
┌────────────────────────────────────┐
│ COFFEE RUN       $42.50     2.9 S  │
│          CATCH BOTH!               │
│  ┌───────────────────┐ ┌────────┐  │
│  │        CUP        │ │        │  │
│  │         ↓         │ │RACCOON │  │
│  │   [ TRAY ]    ▴   │ │        │  │
│  └───────────────────┘ └────────┘  │
│      CAR      CAR      YOUR CAR    │
│  70%        REGULAR       500 PTS  │
│        [ LEFT ]    [ RIGHT ]       │
└────────────────────────────────────┘
```

Preserve the sunset palette, chunky pixel art and striped awning. Animate rising steam, a swishing tail, cups stacking, the queue creeping forward and impatient headlights. Let the menu advertise ridiculous specials. On a miss, curl paper out of the printer or leave a temporary coffee stain. Clear effects before the next prompt.

Show only the active card's controls. Catch Both gets two pads. Card Declined gets one large TAP pad. Tip choices and touch pads share the same order, with a separate No Tip pad only when offered. Use arrows or WASD for directions and Space for actions. Pair every colour cue with a label, shape or boundary. The game stays playable silently and offline.

## US11 · Fair play and replay · P1

- The mode and code reproduce the employee, card, order, amounts, positions, variation and potential prize within a release. The Rush visit number determines its seed. Prior wins determine the shift and timing. Earlier mistakes never reroll a visit.
- Pause or focus loss freezes the timer, motion and reaction. Clear held controls on pause, between visits and on replay. A stuck key or finger cannot complete a sequence.
- When READY ends, start a continuous hold if the player is still holding the matching key or pad for sugar, wallet, handoff, brace, machine or reverse. Count only active time. Ignore taps and choices made during READY. Check the wallet with `900023` and the five-tap reader with `900000`.
- Open input only once the cue is readable. A legal action at the deadline counts once. Resolve the final landing or target check before declaring a timeout. A full 0.8 s reaction must fit after a last-instant response.
- Clamp card difficulty to reachable motion and readable targets. Keep the commute moving without any confirmation dialog.

## Acceptance checks

The [tracker](tasks.md) records which checks have evidence. These scenarios describe the full acceptance criteria.

- Across 1,000 codes, record coverage and verify a winning input path for each dealt challenge. Exercise any missing cards, variants and prize types with targeted cases. Cover all 20 standard cards and five events.
- Replay the same code after a win and a miss. Verify the full deal stays identical. Check different frame rates and uneven frame intervals.
- For every card, try a win, a miss and inactivity. Verify the visible reactions, one recorded result, exact receipt and automatic transition. Check the Mobile Order fallback separately.
- On a $2 order, check 18% ($0.36), 900% ($18), No Tip ($0) and timeout ($0 tip, service delay, −5 coffee, "JUDGMENT: FREE" on the receipt). Verify no extra flat tip or fee, and that timing out never scores better than picking the smallest tip.
- Force Greg to appear. Verify the trench coat, three heads and GREG badge render clear of the targets, the manager gag makes him taller, the receipt reads "Greg (1 employee)", and the card's rules and correct answer are unchanged.
- Deal every Exact Change total ($1.25, $2.25, $3.00) and verify exactly one pair of toonies, loonies and quarters matches, with no pennies anywhere.
- On Cup Swap, verify the countdown does not start until the reveal cue, in the commute and in Rush.
- Start at 95% coffee and score perfect. Finish at 100%. Start at 5% and spill. Finish at 0% and continue. Verify exactly two extra minutes and one $4 cleaning charge for that spill.
- Win each rim prize and check it posts once. Test Highway Miracle before, after and without a toll. Confirm ordinary cards never pay a second rim or office reward.
- Test keyboard and portrait touch at 320 px and 390 px wide. Verify legibility, the correct pads, no covered targets and no dependence on sound or colour.
- Pause mid-catch, during a hold and during a reaction. Resume without a phantom input, skipped frame of gameplay or duplicate transaction.
- Verify Rush life loss, every tenth visit, timing floors, the local streak record and zero impact on permanent finances. Confirm C still starts one Quick Coffee.
- In a first-time playtest, ask players to name the action before their first input and explain their last loss. Record any confusing cue and which visit they wanted to replay.

## Original delivery order

| Phase | Scope |
| --- | --- |
| 1 · P1 | Employee reactions, controls, readable timing and the six existing challenges |
| 2 · P1 | Full tip variants, menu, receipt and coffee rules plus seven new cards (07–10 and 12–14) |
| 3 · P2 | Card 11, cards 15–20, interactive prizes and five rare events |
| 4 · P2 | Coffee Rush, local records and seasonal variations |

## Proposal for review · Greg and the drive-thru prompts

Christine flagged Greg’s appearance and instructions that can be hard to follow. These suggestions keep the current controls, timing, answers, payouts and replay codes in Coffee Run and Rush.

### Make the disguise look barely convincing

On a 320 px screen (`900987`), the two smaller heads sit almost level and Greg waves across the left face. The coat disappears behind three similar faces.

- **Stack them in a crooked column.** Give the top raccoon a low red cap, headset and deadpan stare. A nervous middle raccoon peeks out of the left lapel. A wide-eyed third one pokes out lower on the right, clutching the coat shut. Leave a strip of coat between their masks.
- **Draw one oversized trench coat.** Use a raised collar, broad folded lapels, one dark button line and a single white GREG badge. Keep the waving paw outside the faces and inside the window. Reserve room for the family photo and IOU without covering the badge.
- **Let the disguise slip once.** During pull-up, the bottom raccoon tugs the coat straight and the other two wobble into place. Settle before the player needs to aim. Save the big movements for the payoff. Keep the taller manager (`901168`) and staggered dollar eyes (`901247`). Give price information priority over Greg’s jokes. On `901355`, his line currently displaces the custom tip maximum during preview.

### Say what to do now

Use the card name and a short instruction on arrival. During play, put the current action in the large headline. Keep the target, progress and amounts on the board. Use the actual key or touch label. Change the words in place when the action changes, even in seasonal variants.

| Try this code | Proposed cue sequence |
| --- | --- |
| `900987` · Night handoff | Preview “SLOW HAND” and the hold gesture. Start with “HOLD SPACE” or “PRESS AND HOLD” above the HOLD pad. Once held, show “RELEASE IN STRIPES”. Use the same striped target for the cup and the meter. |
| `900023` · Wallet | Replace “WAIT FOR PAW” with “HOLD SPACE” or “PRESS AND HOLD”. The paw only moves if you hold. Then “KEEP HOLDING” → “LET GO!” as the marker enters the stripes. |
| `900248` · Reverse | “HOLD DOWN” (touch “HOLD BACK”) → “LET GO” on BRAKE → “WAIT” through STOP → “HOLD AGAIN” on BACK. Keep the distance visible. |
| `901431` · Cup Swap | “FOLLOW THE STAR” → “PICK ITS CUP” when the arrows appear. Drop the old tracking hint. Use “FOLLOW THE WALLET” → “PICK ITS RACCOON” for Heist. |
| `900099` · Last Donut | “WAIT! EARLY GRAB LOSES” → “PICK THE DONUT” as the box opens. Keep the pads in place. Early picks still lose here and are ignored during shuffles. |
| `901095` · Brace | “HOLD SPACE” or “HOLD BRACE” → “KEEP HOLDING” until clear. Give Broken Machine its own “HOLD FILL” → “RELEASE TO VENT” cycle. |

**Explain the miss in the same result.** Retire live commands as soon as input locks. Keep the punchline and receipt. Replace “OOPS!” with the cause, such as “GRABBED TOO SOON”, “HELD THROUGH STOP” or “RELEASED EARLY”. Distinguish a late release from a timeout. In Rush, keep the life loss visible.

**Playtest with [T08 and T09](tasks.md#open-playtests).** At 320 and 390 px, ask “Who’s at the window?” before mentioning raccoons. Check that a new player spots three in one coat on a still frame. On keyboard and phone, ask them to name the first input, when to change it and why they missed. Repeat at the fastest Rush shift. Check for clipped text, hidden targets and gestures that accidentally reveal the answer.

## Proposal for review · Coffee Rush from the customer side

**“I can make that streetcar.”** You duck into a café for a double double. Three people on the right, one guy on the left. Easy. Then the guy on the left unfolds a spreadsheet.

Christine wants to explore *Diner Dash* from the customer’s side and likes [Union Sprint](../007-union-sprint/spec.md). This is a **Rush-only proposal**. The café, streetcar and trial values below need review. [US9](#us9--keep-playing-after-the-commute--p2) describes the live game. Keep the drive-thru deck for Quick Coffee, Daily Commute and Random Day.

### What makes the café worth replaying

In the current Rush, each answer locks input for a 0.8-second reaction and a 0.7-second result. That’s longer than the full 1.25-second Card Declined challenge at the fastest shift. Try one uninterrupted 15-second trip through a café. A good decision at the till buys time to take a risk on the way out.

- [Diner Dash](https://support.na.square-enix.com/document/manual/1022/dd_ds.pdf#page=7) rewards grouping similar tasks. Turn that around. Watch what the cashier can do in one batch. Three identical coffees can fly across the counter while one person is still reading out substitutions.
- Give each decision the brevity of a [Nintendo microgame](https://www.nintendo.com/en-gb/Games/Nintendo-Switch-games/WarioWare-Move-It--2403866.html). **PICK A LINE → ORDER → GRAB #78 → RUN!** Keep the same movement and action controls throughout.
- Borrow Union’s overhead view and moving crowd. Here, serving people changes the route. The queue you just watched disappear is now walking across your path.

### Pick a line

![A commuter in yellow faces one office order for twelve cups and three people ordering a single coffee each.](pick-a-line.png)

Use arrows or WASD to step, hold to run. On a touchscreen laptop use four direction pads. Walk onto the footprints to join a line. Both tills work from the starting bell. Each customer shows their order above their head. A row of ticks at each till empties as the cashier works.

For the first trial, one tick takes one second. One drink takes two ticks. The cashier can pour up to three identical single orders in those same two ticks. A twelve-cup office order takes six. Show the batch with a bracket around matching bubbles. The briefcase and long receipt give away the office order before you commit. Three *different* orders take six ticks in total.

Advance automatically as people leave. Step sideways to give up your place and join the other line at the back. Service already completed there still counts. At the front, press Space or **ORDER $2** once to get a numbered ticket and start a three-second brew. A held key cannot place an order. Use temporary funds only.

### Use the wait

![Ticket 78 is ready. A crowd crosses the café between the donut case, two numbered cups and the streetcar exit.](pickup-scramble.png)

The pictures show two moments. In play, keep both tills, two pickup mats, the donut case and the exit fixed in one room. Pin the ticket, brew progress and streetcar clock above the crowd. Keep the yellow coat, backpack, outline and pointer visible in traffic.

- **Play it safe.** Stand between the mats and watch for a gap in the crowd. Both mats are visible. The first cup out might be 87. Your ticket says 78.
- **Go for the last donut.** After ordering, race a fellow commuter to the case. Their donut bubble and turn toward the case signal the race. Press Space or **GRAB** there first for a free donut worth 100 points if you make the streetcar. The coffee keeps brewing. Losing the donut costs only the detour.
- **Take your coffee.** When ready, match the number and striped outline on the mat to the ticket. Use a fresh **GRAB** beside the cup. A wrong grab flashes **87 ≠ 78** for half a second. Keep moving and try again. Your cup stays put.
- **Beat the doors.** Cross the marked exit with your cup by zero, including a tie. An early exit without it points back to your next task. A bump costs a quarter-second stumble, then gives a full second of protection. Keep the drink. On timeout show **STILL IN LINE**, **COFFEE LEFT ON COUNTER** or **MISSED IT BY ONE SIP** according to progress. If you made it, the doors shut on your backpack strap.

### Who gets the joke?

Put human cashiers behind the counter. In the first trial, leave Greg out of Rush. Let the office customer’s receipt roll all the way to your shoes. The goose outside the glass can quietly turn up on the streetcar in your seat. Neither gag covers a target or stops the clock. The [earlier Greg proposal](#proposal-for-review--greg-and-the-drive-thru-prompts) stays available for the drive-thru.

### First playtest, if approved

Try two repeatable mornings in isolation before deciding whether to replace the live Rush deck. Use the same floor plan. Keep the single customer on the left. Switch the office order to one regular and give the three customers on the right different drinks. Swap the pickup side too. Keep the first visit’s [instruction setting](../009-instruction-timing/spec.md). Show one short outcome per morning. Save the full receipt for the end.

- Ask a first-time player which line they chose and why. On replay, look for a changed decision when the orders change. If counting heads is enough, the batching rule needs work.
- Check that both mornings have a winning route without the donut and a tighter route with it. Test switching, grabbing 87 then 78, a last-frame exit, pause during brewing and held inputs across visits. Check keyboard, narrow desktop and touchscreen laptop play under [spec 008](../008-mobile-availability/spec.md).
- Keep the trial separate from existing streak records and garage savings. If expanded, try three lives, one streak step per successful morning and one life lost per timeout. Use seeded queues, pickup sides and customer paths. Increase pressure by crossing more paths after three wins. Verify each route before shortening any clock.

## Decisions for review

Christine approved the three proposed rules for playtesting and asked for more challenge and a clearer Greg.

1. **Pacing.** Daily Commute, Random Day and Quick Coffee each get one surprise. Rush gets back-to-back visits.
2. **Penalties.** Use the US5 totals once. The former combined six-minute penalty no longer applies to Coffee Run.
3. **Earnings.** Award delivery and rim rewards only on winning the matching event. Check the effect on full-day income in playtesting.

**Still open.** Are the fading arrows, second catch, stop-and-go reverse and four receipt waves readable at the faster pace? Does Greg read as three raccoons sharing one coat?

**New decisions for Christine**

1. Should Greg’s disguise wobble into place on arrival, or should the three stay perfectly still until the payoff?
2. Should the live action take over the headline after pull-up, with a short cause replacing “OOPS!” on a miss?

**Coffee Rush redesign · Open**

Christine asked for the customer’s perspective and cited Diner Dash and Union Sprint. The following choices are open.

1. Should the first trial focus on reading the queues and beating the streetcar, or on collecting a group order across counters?
2. Should Rush drop the raccoon entirely or give Greg the twelve-cup order as a fellow customer?
