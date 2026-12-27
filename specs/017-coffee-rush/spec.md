# 017 · Coffee Rush — Last Seat on the 504

**Draft for Christine · proposed playtest** · [Tracker](tasks.md) · [Current café](../004-coffee-run/spec.md#coffee-rush-from-the-customer-side) · [Three-game lineup](../012-three-game-focus/spec.md) · [Game](../../toronto-traffic-tycoon.html)

You’ve got your double double. The upper aisle is full of people getting off the 504. There’s a gap behind the last suitcase. **A Canada goose with a little briefcase is making a beeline for the only window seat.** Cut through the gap for the seat or take the long way and ride standing up. Either way, get on that streetcar.

## What gets predictable

I played [900006](../../README.md#cheat-codes) and tried the same shortcut across 250 simulated opening visits. Walk along the counter after pickup, then step down at the door. The crowd never touches that row. Even the six-second line gives you enough time.

| Route in the current game | Boarded | Time left on the 15-second clock |
| --- | --- | --- |
| Fast line, straight to the cup | 250/250 | 8.38–8.78 s |
| Fast line, last donut too | 250/250 | 7.58–8.78 s |
| Slow line, straight to the cup | 250/250 | 4.38–4.78 s |

These scripted runs on [651a078](https://github.com/TangoMango223/toronto-traffic-tycoon/commit/651a078f75514b952cb293ca441c771f1a6bccfd) measure the shortcut. Human reaction times will vary. I used standalone seeds 900000–900249 internally, 60 updates per second, a step every 0.2 seconds and the known pickup mat. The direct route spent 2.0–2.4 seconds standing at the mat before the cup was ready.

Borrow the [401’s visible warnings](../011-highway-chaos/spec.md#road-events) and the [camera game’s three rounds and finale](../013-speed-camera-hell/spec.md#one-stop-up-to-three-rounds). The café skill is **reading where people are about to move**. Keep the room familiar so you can spot the change.

## One café, three visits

Keep **pick a line → order → grab your cup → board** on one clock. The 504 stays on the right. Keep the two tills, both striped mats, the $2 order, three-second brew and optional last donut. A fresh press still collects the drink. Stepping through the door with it wins.

| Standalone visit | What changes | What you learn |
| --- | --- | --- |
| 1 · The usual | Play today’s café. Keep the counter route open. | Read the order bubbles, spot your name and find the 504. |
| 2 · Morning rush | One event from the table below. The counter route ends at a queue rope. | Read one warning and change your route. |
| 3 · Last seat | Deal the other two events in their natural order. The goose races you. | Use both clues to beat a rival on the same trip. |

- **Standalone** keeps three lives and endless streaks. Count visits including misses. Even two opening misses lead to the goose on visit three. For each later group of three, shuffle the events again. Deal one on each visit and bring back the goose on the third. Avoid the same event on adjacent visits. Keep the existing clock of 15 seconds minus one per three wins, down to 11. Keep the short automatic transition and show instructions only before visit one.
- **Daily** stays one 15-second café visit at stop three. Give it the rope, one event and the goose. A missed ride still takes you to the three-stop results. Daily never spends a standalone life or writes a Rush record.
- **Practice** keeps 900006’s fast left line, left cup and existing opening inputs. Propose Office Run on visit two, then Double Take and Let Them Off on visit three. Replay and Restart go back to the same opening visit. New Run deals a new shift. Leave the five-stop lineup and drive-thru unchanged.

### Try the same opening twice on 900006

The first two visits currently open with three matching orders on the left and the office order on the right. Both pay off the same left turn. In this draft, visit one still rewards that instinct. On visit two the left customer adds a floor’s worth of coffee. The right cashier waves the office through. Switch right and pay at three seconds, or stay left and pay at six.

On visit three, the left till has one iced order. Pay there at two seconds. Your slip has a star. At three seconds the star appears on the left mat. The donut is still in reach. At five seconds both baristas call your name and riders crowd the upper exit. Grab the star, take the lower opening and board by 8.5 seconds. Miss the seat by a tenth and you still have 6.4 seconds to catch the ride.

## Three events, one action button

| When | What you see | What you can do |
| --- | --- | --- |
| **Office Run** · Queue | A phone rattles over the fast order. “Wait. The whole floor wants one.” A long receipt unfurls. The other cashier waves the line through. | Switch at the footprints or accept the wait. Both tills keep working. |
| **Double Take** · Brew | Two customers have your first name. Your order slip shows a **star** or a **ring**. Both cups have the same name, with a different mark on each lid. | Read your slip while moving. Grab the matching lid or squeeze in a donut run while the coffee brews. |
| **Let Them Off** · Exit | Passengers press against the glass. Two sets of footprints point out of the 504 across one aisle. “I’m getting off!” | Slip behind them or take the other aisle. The door stays open. |

### Pick a line

On Office Run, show the phone and receipt at **0.8 s**. Replace the usual two-second and six-second clear times with **six and three seconds** respectively, measured from the start. Show both new waits immediately. The change happens once, before either till can take payment. The customer at the till adds the office order. Keep anyone already on the footprints in place until they step away. Both lines advance automatically. A switch gives up the old spot.

### While the coffee brews

On Double Take, reveal the slip when you pay. Show the two lid outlines on the mats **one second after payment** so you can change course before the call. Both cups appear at three seconds. Keep your mark next to your name until pickup. Replace Chris’s usual pickup for this visit. The other customer takes the decoy one second after the call, revealing the safe choice if you wait. An early grab says **STILL BREWING**. A wrong grab says **OTHER JOHN!** or **OTHER JANE!** and briefly pulses your mark. Leave the real cup available. The clock keeps running and there’s no charge for a retry. Switching names in Settings updates both calls and preserves the marks.

### Get out

From visit two onward and in Daily, show a short rope across the counter shortcut as soon as you order. On the [13 × 6 floor](../../js/coffee-rush.js), block column 10 on rows 0 and 2, leaving openings on rows 1 and 3. Keep the back aisle open. A player pressing into a post sees arrows to the openings and can turn immediately. No damage or stun. The rope is beyond both tills and mats. Keep it visible through boarding.

On Let Them Off, mark **one** opening with outward arrows and the other with a boarding arrow. Show them at the ready call. At least **0.8 s later**, two riders walk left on the marked row from column 12 through column 9, one tile apart at four tiles per second, then leave the path. Leave the other opening clear of all traffic until they pass. A bump uses the existing 0.25-second stumble and one second of protection. No dropped cup. Keep the same shapes for drawing and contact. Anyone already through the doors counts as aboard.

## The goose · Third-visit finale

The goose already [sits in the window](../../js/coffee-rush-art.js). Start with the seat empty. Show a little briefcase on the platform at the bottom of the scene. At two seconds, the goose steps out from behind it. At five seconds it tucks the case under one wing and runs, even if you’re still in line.

**Race for the seat.** If the seat is still available at payment, mark one of the two openings with a striped seat ticket. Go through it with your cup and board before the goose sits down for **+200**. Boarding by any other route still wins the visit. On Let Them Off, put the ticket on the clear opening. The first step from column 9 into column 10 carrying coffee decides the route. The marked row gives you the ticket automatically. Any other row forfeits it, including the back aisle. No extra tap.

**Give the goose a fair start.** Try a finish **8.5 seconds after the visit begins**, independent of when you order or grab. Show the seat and deadline from the start. If you’re still waiting for coffee, the goose will happily sit down first. Animate its approach along a separate platform strip so it never blocks the floor. On a tie, give the ticket holder the seat.

**Keep the main clock running.** When the goose wins, show it settling into the window with its briefcase on the next seat. Clear the ticket at the deadline or after taking another route. While carrying coffee, switch the hint to **STANDING ROOM · BOARD →**. Otherwise keep showing the current order or pickup instruction. Keep both openings usable. No loss of time, points, lives or coffee for losing the race. If you win, the goose stands in the aisle reading a tiny newspaper upside down. Try a single line on the result strip.

| Result | What the player sees |
| --- | --- |
| Seat and donut | **+300 · WINDOW SEAT + DONUT** · “The goose has filed a complaint.” |
| Seat only | **+200 · WINDOW SEAT** · “Honk if you paid your fare.” |
| Boarded without the seat | **CAUGHT THE 504!** · “His bag got a seat too.” Keep any earned donut bonus. |
| Missed the ride | Show the existing reason for the miss. The goose waves through the window. |

## Landscape sketch

Double Take and Let Them Off on visit three. You matched the star. Passengers are about to step into the top opening. The ticket is below them.

```text
 RUSH 3    2 LIVES       JANE  ★  GOT IT       9.4 s   [Ⅱ]
 ┌───────────────────────────────────────────────────────┐
 │    TILL      ░      ░      TILL       ║        504   │
 │            YOU ↓                      ←  ←   getting │
 │ DONUT          ↓                      ║        off   │
 │                └────────────────────  ▧  →    DOOR   │
 │          suitcase →                                  │
 │     goose  ────────────────►              seat 2.9 s │
 └───────────────────────────────────────────────────────┘
        HOLD TO WALK              ▧  SEAT THIS WAY →
```

Keep the visit timer largest. Put the small seat countdown beside the seat icon. Move the goose strip outside the walkable tiles. The star and ring live on the slip and lids during pickup. Clear the pickup labels once the cup is in hand. The arrow at the opening carries the instruction even with sound off, in greyscale or with reduced motion. Urgent cues take priority over chatter. Keep both thumbs clear of the exit.

**Controls** · Arrows or WASD to move, Space to Order, Donut or Grab. Keep the [Android](../015-mobile-playtest/spec.md#two-thumb-sketch) and [Apple](../016-apple-landscape/spec.md) flick, held walk and single contextual action, plus optional direction buttons and laptop touch. Keep [Wait for me](../009-instruction-timing/spec.md). Pause, rotation and app switching freeze every cue and clear held movement. Require a fresh action after Resume.

## Scoring and fair play

- Boarding with the cup on the final frame counts. Award the usual hit, streak and time bonus once. Add **+100** for the donut and **+200** for the seat independently on boarding. A missed ride forfeits both, even with the ticket. Never multiply the extras by the streak. Show each earned bonus once on the receipt and copied card. Keep one $2 charge, the temporary wallet, existing save keys and ETA rules.
- Shuffle each three-visit event set from the shift seed. Draw lid marks, rider lane and ticket from the visit seed, independently of chatter and the other games. Use the Daily café seed for the single Daily draw. Replay the same inputs at different frame rates. A name, theme or control change cannot reroll the room.
- Every deal needs a clean path from either till at 15 seconds and a fast-line path to the seat at 11 seconds. Include real walking speed, the brew and a 0.3-second reaction allowance per new cue. Keep at least 0.5 seconds of slack on the tested seat route. Reroll conflicting traffic before play. A donut plus seat can be harder. Verify that both are reachable together on 900006’s third visit.
- Try 900006 twice. Can a new player board after losing the race and explain what happened? Can a returning player choose a different opening and take the seat? Check the first three visits, an 11-second shift, one Daily result and a replay offline. [Tracker](tasks.md) lists the boundary cases.

## Decisions for review

All changes above are proposals. Christine’s decisions are open.

1. **How often should the goose appear?** I’d try every third standalone visit and every Daily finale so a Daily player gets the payoff in one commute.
2. **What should the race cost?** I’d keep the seat worth +200 and let a standing passenger keep their streak. Try the 8.5-second target before changing the main clock.
3. **Which events should go into the first playtest?** I’d try all three, with the familiar first visit on 900006 as the comparison.
