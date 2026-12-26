# 004 · Coffee Run — Double Double Trouble

**Playable · tuning open** · [Play offline](../../toronto-traffic-tycoon.html) · [Plan](plan.md) · [Tasks](tasks.md) · [Commute](../001-commute-microgames/spec.md) · [Wallet](../002-driving/spec.md)

Press **C** for one Quick Coffee visit or **H** for Coffee Rush. The deck contains 20 standard challenges and five special events. Choose **DECLINED** on the title screen or enter `900000` for the five-tap card reader. Enter `900987` to see Greg at the handoff. Both codes start one visit. Use **H** to start Rush and **Replay** to repeat that shift from visit one. [Decisions for review](#decisions-for-review) records the player’s direction and remaining tuning questions.

[Coffee Rush gameplay and concept art](#coffee-rush-from-the-customer-side) · Approved for playtesting

## The visit

The following window and deck rules apply to Quick Coffee and commute visits.

You pull up for a $2 coffee. The raccoon swivels the terminal around. The smallest suggested tip is 100%. You spot **NO TIP** just as he holds up a photo of his children. You press Down. He looks straight at you and slowly shuts the window.

**One visit, one surprise, one result.** Keep that rhythm in Daily Commute, Random Day and Quick Coffee. Even a spectacular failure should make the player want to see what happens at the next window.

| Beat | What the player sees and does |
| --- | --- |
| Pull up · [Instruction time](../009-instruction-timing/spec.md) before the visit | The queue rolls forward. The employee waves. Preview the action and relevant controls. Keep the answer hidden until play starts. |
| React · varies by card | Reveal the challenge and start its clock once the action becomes available. [Timing rules](plan.md#timing) give each skill a separate limit. |
| Payoff · 0.8 s | Lock the outcome immediately. Show the physical consequence, the employee's expression and the actual reward or loss. |
| Result · 1.65 s | Keep the punchline and receipt above the counter. Show points or a lost life in the same view. Advance automatically, including after a timeout. |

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
| 01 | Order up! | Copy four arrows in order before you forget them. Unfinished arrows fade. Hockey orders use five arrows. Each needs a fresh press. | Gravy in a cup · Wrong order |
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

**Coffee Rush** starts with three lives. Every failed visit costs one life. A success adds to the streak. A miss resets the streak. The third miss ends the session and shows the best streak, saved locally. Each visit is a [continuous café run](#coffee-rush-from-the-customer-side). Start at 15 seconds. Tighten the clock by one second every three total wins down to 11 seconds. Add a crossing group after three wins and on every tenth visit. Show one 0.7-second result before the next visit.

Keep the highest valid streak across Replay and New Run. If storage is unavailable or full, retain the best streak in the current tab and mark it as session only on the result card.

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
- On Cup Swap, verify the countdown does not start until the reveal cue, in the commute and in Quick Coffee.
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

Christine flagged Greg’s appearance and instructions that can be hard to follow. These suggestions keep the current controls, timing, answers, payouts and replay codes in the drive-thru.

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

**Explain the miss in the same result.** Retire live commands as soon as input locks. Keep the punchline and receipt. Replace “OOPS!” with the cause, such as “GRABBED TOO SOON”, “HELD THROUGH STOP” or “RELEASED EARLY”. Distinguish a late release from a timeout.

**Playtest with [T08 and T09](tasks.md#open-playtests).** At 320 and 390 px, ask “Who’s at the window?” before mentioning raccoons. Check that a new player spots three in one coat on a still frame. On keyboard and phone, ask them to name the first input, when to change it and why they missed. Repeat at the fastest drive-thru setting. Check for clipped text, hidden targets and gestures that accidentally reveal the answer.

## Coffee Rush from the customer side

### Pick a Line

![A commuter in yellow faces one office order for twelve cups and three people ordering a single coffee each.](pick-a-line.png)

One clock runs from the café entrance to the streetcar. [Diner Dash](https://support.na.square-enix.com/document/manual/1022/dd_ds.pdf#page=7) rewards grouping similar tasks. From the customer side, read what the cashier can do in one batch.

One guy unfolds a spreadsheet for twelve coffees. He takes six seconds. Three people ordering identical drinks take two seconds together. Three different drinks take six. Show order bubbles, bracket matching drinks and tick down the work at each till. Vary which side is faster. Watch for indecision and a missing wallet as well as a long receipt.

Walk onto the footprints to join. Advance automatically or step sideways to switch and lose your place. Both tills keep working. Press **ORDER $2** at the front to pay once from temporary funds and start the three-second brew. The same pickup scramble follows on the remaining clock. Keep the floor plan fixed throughout.

### Pickup Scramble

**Settings → Player name** · `[✓ John Smith] [ Jane Smith ]`

Start as **John Smith**. Choose either name from the title or pause screen. Remember the choice in this browser, or keep it for the session if storage is unavailable. An unrecognized saved name falls back to John. Switching during a visit updates the cues on resume without changing the order, clock, score or replay.

**“CHRIS!”** A guy in a suit bolts for his iced coffee. You were about to go that way. For a second, there’s a clear path to the last donut. Then your phone lights up. **“JOHN! Double double ready!”** Your streetcar is already outside.

![Early concept art. A barista waves and the phone banner announces a double double. A passing customer says “Wagwan?” Five seconds remain.](pickup-scramble.png)

**Rush only.** Stay in the same room after ordering. Get your coffee onto the streetcar before the doors close. [US9](#us9--keep-playing-after-the-commute--p2) describes the live game. Leave Quick Coffee, Daily Commute and Random Day at the drive-thru.

### The crowd tells you where to go

Every call moves someone. You can see other customers’ drinks in their thought bubbles. When the barista lifts an iced coffee, the customer with the matching drink turns toward it. That’s your chance to slip behind them. A suitcase trails one square behind its owner. A cyclist looks over their shoulder before cutting across. Give each turn a visible half-second warning.

Here is one example with **eight seconds left** when you pay. Use arrows or WASD to step, hold to run, and press Space beside an item to grab it. On touchscreen laptops use four direction pads and **GRAB**. Keep the counter, exit, clock and yellow-jacketed player in view.

| Time left | What changes | What I can do |
| --- | --- | --- |
| 8 s | My in-game phone shows **JOHN · DOUBLE DOUBLE · BREWING**. A commuter eyes the last pink donut. | Take the middle aisle for a safe pickup or race them to the case. |
| 7 s | **CHRIS!** He crosses to the left. My phone still says **BREWING**. | Follow him through the gap or cut behind him to grab the donut. |
| 5 s | **JOHN!** The other barista waves. My phone shows **Double double ready!** with the same cup icon as the striped mat. | Go straight to my cup or finish the detour. The cup stays put. |
| 2 s | The streetcar doors start sliding. People who collected drinks are heading out too. | Slip behind the suitcase or take the longer clear aisle. |
| 0 s | My backpack strap gets caught in the doors. | Crossing with my coffee on the final frame counts. The goose has my seat. |

### Get Out

**One decision worth replaying.** The donut adds 100 points only if you board with coffee. Show the bonus on the case and a donut icon when collected. If your rival wins, the empty case tells you to turn back. On a second attempt you know where Chris is going. Can you get both this time?

- Only a fresh grab at your ready cup collects it. A wrong grab shows **THAT’S CHRIS’S** and lets you keep moving. Grabbing early, holding the button or walking past never takes a drink. The phone switches to **RUN!** on pickup.
- A bump costs a quarter-second stumble with one second of protection afterwards. Keep the drink. Reaching the exit empty-handed points back to the counter. A timeout before ordering shows **STILL IN LINE**. After ordering it shows **LEFT YOUR COFFEE** or **MISSED IT BY ONE SIP**.
- Keep the name call visible in a speech balloon and the ready banner pinned until pickup. Use the first name selected in Settings for the phone banner, the **WATCH FOR** hint and the barista’s call. All alerts live inside the game and work silently offline. No system notifications, account lookup or typing before play.

### The people in line talk to you

Give nearby customers a chance to throw a line your way. Pick by what just happened, with the same pool available to every customer.

| Moment | Possible lines |
| --- | --- |
| Pass close by | “Wagwan?” · “You good?” · “You in line?” |
| About to cross your path | “Lemme sneak by.” · “Sorry, sorry, sorry.” |
| You beat them to the donut | “That’s a violation.” · “Mans was saving that.” |
| You reach for their drink | “Fam, that’s mine.” · “You’re Chris now?” |
| You head for the streetcar | “You catching the 504?” · “Next one’s a short turn.” · “Just walk to Spadina.” |

Try up to two asides per visit, one small bubble at a time. Skip a line if it would cover the player, an item, the name call or the exit. Suppress new asides during the last two seconds. The barista always gets the big balloon. Use a separate seeded draw for chatter. The same inputs on Replay reproduce the jokes. New runs can change them without changing anyone’s route. Avoid repeating a line on consecutive visits.

### Why try this first?

In the old Rush each answer locked input for a 0.8-second reaction and a 0.7-second result. That’s longer than the full 1.25-second Card Declined challenge at the fastest shift. Let the player keep moving through the jokes. Use the short commands of a [Nintendo microgame](https://www.nintendo.com/en-gb/Games/Nintendo-Switch-games/WarioWare-Move-It--2403866.html) and the overhead movement of [Union Sprint](../007-union-sprint/spec.md). Here the baristas’ calls let you predict the traffic.

Try human baristas and leave Greg out of the first Scramble. The [earlier Greg proposal](#proposal-for-review--greg-and-the-drive-thru-prompts) stays available for the drive-thru.

### First playtest

- Try two seeded Scrambles with opposite pickup sides and different crossing paths. Ask a first-time player whose coffee came out first and what made them move. On replay, watch for a deliberate shortcut or a donut attempt. If players can win just by camping at one mat every time, change the crossings.
- Prove a safe route and a tighter donut route for each deal. Check wrong and held grabs, a last-frame exit, pause during brewing, and identical routes with chatter enabled or suppressed. Verify the name, cup and exit stay readable on narrow desktop and touchscreen laptops under [spec 008](../008-mobile-availability/spec.md).
- Keep [first-visit instructions](../009-instruction-timing/spec.md), one short outcome per visit and the local best streak. Preserve garage savings.

## Decisions for review

Christine approved the three proposed rules for playtesting and asked for more challenge and a clearer Greg.

1. **Pacing.** Daily Commute, Random Day and Quick Coffee each get one surprise. Rush gets back-to-back visits.
2. **Penalties.** Use the US5 totals once. The former combined six-minute penalty no longer applies to Coffee Run.
3. **Earnings.** Award delivery and rim rewards only on winning the matching event. Check the effect on full-day income in playtesting.

**Still open.** Are the fading arrows, second catch, stop-and-go reverse and four receipt waves readable at the faster pace? Does Greg read as three raccoons sharing one coat?

**New decisions for Christine**

1. Should Greg’s disguise wobble into place on arrival, or should the three stay perfectly still until the payoff?
2. Should the live action take over the headline after pull-up, with a short cause replacing “OOPS!” on a miss?

**Coffee Rush · Approved for playtesting, December 24, 2026**

Christine chose one continuous Pick a Line → Pickup Scramble → Get Out visit. Read the other customers, switch queues, watch for your name and in-game notification, collect your drink and dodge the crowd to catch the streetcar. Include randomized Toronto chatter. Keep Greg at the drive-thru for this trial.

**Player name · December 26, 2026** · Which names can players use? The requested choices are John Smith and Jane Smith, with either allowed as the default. The examples use John. Chris still orders the iced coffee.

**Open tuning.** Can a first-time player spot the faster queue? Is the donut tempting once they know the room? How much warning does the crowd need at the shortest clock?
