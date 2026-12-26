# [![Toronto Traffic Tycoon](docs/images/banner.png)](https://toronto-traffic-tycoon.vercel.app/)

Dodge traffic on the 401, beat the speed cameras or catch the 504 with a double double in hand. I made this pixel-art game for fun. It’s my personal hobby project about commuting in the Greater Toronto Area.

**[Play Toronto Traffic Tycoon](https://toronto-traffic-tycoon.vercel.app/)** on a laptop or desktop. Press **Enter** for **Daily Commute**. Play the three stops below in order, ending with one café visit. The route resets at Toronto midnight. Open **Game Modes** to practise a single game, or play Coffee Rush with three lives.

| Game | Key | First move |
| --- | --- | --- |
| 401 Express | 1 | Tap ← or → to change lanes. Reach 750 m in 33 seconds with a heart left. |
| Speed Camera Hell | 2 | Hold ↓ to brake or ↑ to accelerate. Clear 75% of flashes across up to three rounds. |
| Coffee Rush | 3 or H | Follow the footprints and press Space to order. Grab your cup at the striped mat and run right for the streetcar. |

Press **1** to drive up to three rounds. **Next Drive** gives you a new road and three fresh hearts. **Replay** repeats the current round. Daily Commute always moves on to cameras after one drive.

On the 401, check the overhead signs for your exit. Follow the green arrows through the last stretch. [Driving tips](#401-express)

Press **2** for [Speed Camera Hell](specs/013-speed-camera-hell/spec.md). Each round gives you four flashes with tighter targets and less time. Standalone always plays three rounds. Daily draws one to three. Hold your speed for the last 0.6 seconds in a school zone, release both pedals for the last 0.3 seconds by the streetcar and watch for downhill acceleration on the Don Valley Dip.

After the twelfth flash, **POLICE** pulls you over even if you drove perfectly. Hold **↓** when the marker reaches the stripes. Find your licence and insurance with the arrows and **Space**, then use the arrow beside each reply to earn three smiles. On a touchscreen laptop, hold the brake pad and tap your picks. Each successful part earns 150 points, plus 50 for finishing. Try **Cheat Codes → 500003** to practise with the same officer.

We’re [focusing on these three games](specs/012-three-game-focus/spec.md) for now. Random Day, other games, replay codes, Records and Garage are paused. Your saves stay in this browser. [Playtest tracker](specs/012-three-game-focus/tasks.md)

**Game Modes** lists the three standalone games. **Cheat Codes** gives each one a fixed challenge for practice. Select or type `500007` for 401 Express, `500003` for Speed Camera Hell or `900006` for Coffee Rush. Choose **Play Code** to repeat that challenge. [Menu spec](specs/014-game-menus/spec.md) · [Tracker](specs/014-game-menus/tasks.md)

[Mobile play](specs/008-mobile-availability/spec.md) is paused on phones and tablets, both online and offline. Touchscreen laptops still work.

## Screenshots

These screenshots include games from the full lineup. The café game in Game Modes is Coffee Rush.

| 401 Express | Parking |
| :---: | :---: |
| ![A red car approaches the Kennedy exit in rush hour traffic on the 401.](docs/images/401-express.png) | ![Geese block the way to the last open spot at Downtown Green P.](docs/images/parking.png) |

| Coffee Run | Speed Camera Hell |
| :---: | :---: |
| ![A raccoon at the drive-thru waits for five more taps after the card is declined.](docs/images/coffee-run.png) | ![The speedometer reads 41 km/h inside the green band, one second before the camera flashes.](docs/images/speed-camera-hell.png) |

| TTC Sardines | Union Sprint |
| :---: | :---: |
| ![A commuter and backpack need to squeeze into two striped spaces on a packed train at Bloor-Yonge.](docs/images/ttc-sardines.png) | ![The board lights up for Barrie on platform 9 with eight seconds left to cross Union Station.](docs/images/union-sprint.png) |

## Play offline

1. Download and unzip the project, or clone this repository.
2. Open [`toronto-traffic-tycoon.html`](toronto-traffic-tycoon.html) in your browser. Keep `game.css` and the `js/` folder beside it.
3. Select a game or press **Enter** for Daily Commute.

Once downloaded, the game runs without a server, build step or internet connection.

**Controls** · Move with the arrow keys or WASD. Press **Space** for the action on screen and **P** or **Esc** to pause. On a touchscreen computer, use the on-screen buttons. The game is silent and pauses when you switch away.

**[Instruction time](specs/009-instruction-timing/spec.md)** · Press **Enter** or choose **Start now** to skip the countdown. **Settings** on the title or pause screen lets you change the 10-second default or choose **Wait for me**. Coffee Rush shows instructions only on the first visit. [Timing checks](specs/009-instruction-timing/tasks.md)

<details>
<summary>Full lineup reference · includes modes paused during the three-game playtest</summary>

## Choose a mode

Open **Game Modes** for two full commutes, Coffee Rush and seven single games. These shortcuts also work on the title screen.

| Mode | Shortcut | What you get |
| --- | --- | --- |
| Daily Commute | Enter | Five stops with one to three drives, reset at Toronto midnight |
| Random Day | R | Five shuffled stops with either TTC Sardines or Union Sprint |
| Coffee Run | C | One surprise at the raccoon’s drive-thru |
| Coffee Rush | H | Pick a line, grab your drink and catch the streetcar |
| Gas Run | G | One shot to stop the pump at $20.00 |

### [Gas Run](specs/002-driving/spec.md#us10--gas-prices-the-other-gta-sport-player-feedback-dec-24)

![The pump display turns green at $20.00.](docs/images/gas-run.png)

Press **G** to go straight to the pump. Choose **Start now** or wait for the countdown. Press **Space** or tap **Stop** when the total turns green at **$20.00**. A perfect fill earns 150 points. This game leaves your wallet alone.

## The five stops

Daily Commute starts on the 401. Any drive can get chaotic. You might get sent back to the 401 instead of Speed Camera Hell. On a three-drive day, you also drive instead of Parking. Coffee Run stays third and TTC Sardines closes the day. Random Day shuffles the original five games and can swap Union Sprint in for TTC Sardines. A miss costs you your streak, but the commute continues.

To try again right away, press **P** and choose **Restart**.

### [401 Express](specs/002-driving/spec.md)

**Drive 750 m in 33 seconds with at least one heart left.** The car accelerates on its own. Tap **← / →** to change lanes, hold **↑** for gas or **↓** to brake. Watch for a blinker before a car cuts in. Dodge it or press **Space** to honk when prompted.

Follow your passenger’s exit number at the first split. In the last 100 m, look for that number again. Follow the green arrows through the final opening and cross the stripe for 100 points. A wrong exit adds three minutes without costing a heart.

**Every drive deals two to four [road events](specs/011-highway-chaos/spec.md#road-events).** Replay keeps the same events and exit.

- **Ontario Construction Season** closes the right lane. Follow the arrows through the cones. Let us know if you spot a worker.
- **Just One More Lane** solves Ontario traffic until the brake lights come on. Watch for the gap on the wider road.
- **The Costco Exit** sends two loaded vans across your path. Watch the blinkers and dodge or honk.
- **Blinding Lights** fills your mirror with high beams. Change lanes and stay there for half a second to shake the pickup.
- **Emergency Vehicle** marks the ambulance lane with a cross. Clear it before the ambulance catches up or lose three minutes.

**Back on the 401?** You get three fresh hearts each time. Roads vary from two to nine lanes. About one drive in 50 reaches nine. Watch for bouncing tires and sudden cut-ins. Brake for a phantom jam or a last-second exit. Watch for loose mattresses and merge where the roadwork arrows point.

**Take the 407** by finishing the drive that leads to the blue ramp. Move to the far right and press **Space** again or tap **Take 407** within two seconds. Check the toll first. Waiting keeps you on the free 401. Taking the ramp saves 12 minutes and starts a surprise six-second game worth 150 points. The ramp only appears in full commutes.

### [Parking](specs/003-parking/spec.md)

**Park in two of three lots.** Follow the arrow on your red car. Tap **← / →** to line up with a **P**, wait for the aisle to clear, then hold **↑** or **↓** toward the space. Release when the marker reaches the stripes. A gold **P** takes one tap.

- **Lot 2** · If you see two signs, avoid the space where the posted ban covers the time on screen. The wrong space counts as a park but costs $30.
- **Lot 3** · If the rival gets there first, follow the arrow to the other space. Remember the pillar from your last successful park for the trip back.

### [Coffee Run](specs/004-coffee-run/spec.md)

**Clear one drive-thru challenge before its timer runs out.** The same key can mean a tap, a hold or a release. During **Watch**, track the object and wait for **Pick** before choosing. See the [coffee replay examples](#share-or-replay-a-commute) for specific orders.

### [Coffee Rush](specs/004-coffee-run/spec.md#coffee-rush-from-the-customer-side)

Press **H** for a morning at the café. You have 15 seconds to get your double double onto the 504. Each miss costs a life. Three misses end the run.

1. **Pick a Line.** Hold arrows or WASD to run to the footprints. Three identical coffees can beat one office order. Step sideways to change queues. Press **Space** at the till to order for $2.
2. **Pickup Scramble.** Watch for **JOHN** or **JANE**, then press **Space** at the striped mat. Chris ordered the iced coffee. For an extra 100 points, grab the last donut on the left while your coffee brews and make it out in time.
3. **Get Out.** Run through the exit on the right. Watch for the trailing suitcase. Every three wins shave a second off the next clock, down to 11 seconds.

You start as **John Smith**. Choose **John Smith** or **Jane Smith** in **Settings → Player name** on the title or pause screen. Your browser remembers the choice when storage is available.

On touchscreen laptops, use the arrows and the action pad. [Playtest tracker](specs/004-coffee-run/tasks.md)

### [Speed Camera Hell](specs/001-commute-microgames/spec.md#us2--five-different-reflexes--p1)

**Be in the green band for three of four flashes.** Hold **↓** to brake or **↑** to speed up. The camera fires every three seconds. Check the new target after each flash.

The dial switches to the next target immediately. If you see a $65 ticket while the needle is green, the ticket is for the previous flash. Going too slowly also misses the shot.

### [TTC Sardines](specs/006-ttc-sardines/spec.md)

**Cover both striped squares at once before the 12-second door clock runs out.** Tap an arrow to move one square. **Space** swings the backpack clockwise and **Shift+Space** swings it back. On a touchscreen laptop, use the two **Turn** buttons. If you can’t fit through the door, turn the bag behind you first.

If the PRESTO reader appears, press **Space** as the card crosses the middle of the bar. If you miss, the gate still opens. Space then controls the bag again.

### [Union Sprint](specs/007-union-sprint/spec.md)

**Catch your train in 15 seconds.** Look for your yellow hat and hold a direction to run.

1. Go left for breakfast or right for PRESTO. Press **Space** to order or tap. Walk away before pickup and you still pay.
2. Match the platform and destination when the board flips. At a wrong door, move away. Choosing **Board** there sends you on a 25-minute detour.
3. Press **↑** at the correct arrow, then climb with four taps, **← → ← →**. Press **Space** if someone blocks the doorway.

Board with five seconds to spare for a window seat and 100 extra points. A tie at zero counts. A missed train adds 47 minutes. If an inspector asks for proof of payment, use the arrows to search your pockets for a transfer.

## Share or replay a commute

Press **Enter** or choose **Replay** to repeat your run. **New Run** deals a fresh challenge in the same single game. **Copy Card** includes a replay number for Daily Commute, Random Day and Coffee Run.

On the title screen, open **Replay Codes**. Enter a number or select an example, check the first game and number of stops, then choose **Play Code**. Numbers below 500000 replay a Daily Commute. Numbers from 500000 to 899999 replay five shuffled stops. Numbers from 900000 to 999999 replay one coffee order. Older 401 practice and Coffee Rush numbers still open Random Day and Coffee Run respectively.

**Five-stop replays**

| Code | First game | What to look for |
| --- | --- | --- |
| `261226` | 401 Express | Three different 401 roads |
| `261225` | 401 Express | Two drives with Parking in between |
| `261011` | 401 Express | Take the first 407 ramp for Green Wave |
| `261025` | 401 Express | Take the first 407 ramp for Cruise Control |
| `261224` | 401 Express | Take the first 407 ramp for Last Exit to Markham |
| `261114` | 401 Express | Take the first 407 ramp for The Entire Highway Is Yours |
| `500000` | Parking | Downtown Green P on Boxing Day |
| `500003` | Speed Camera Hell | Brake for 30–50 km/h, then accelerate for 60–80 |
| `500005` | TTC Sardines | Board at Bloor–Yonge with your backpack |
| `500006` | TTC Sardines | Time the PRESTO tap at St George |
| `500007` | 401 Express | Shake the high beams, watch a seventh lane fill up and take Markham Road exit 383. |
| `500014` | Parking | Look out for the reversing SUV at IKEA North York |
| `500017` | Union Sprint | Catch the Barrie train |
| `500029` | 401 Express | Choose Fast at Midnight Hike for the $20 pump |
| `500644` | Union Sprint | Risk waiting for a hash brown before the Kitchener train |

**Single Coffee Run replays**

| Code | Challenge | What to do |
| --- | --- | --- |
| `900000` | Card Declined | Tap **Space** five times. Release between taps. |
| `900009` | Exact Change | Pick two different coins that add up to the amount on the till. |
| `900047` | Cup Swap | During **Watch**, follow the star through both swaps. When **Pick its cup** appears, choose the cup hiding it. |
| `900052` | Back It Up | Hold **↓** to reverse. Let go on **Brake**, wait through **Stop**, then back up again. |

## Personal records

Choose **Records** on the title screen to see your Daily Commute and Random Day bests, last 10 scores and replay codes, lifetime totals and three achievements. Every finished five-stop commute counts, including replays. Coffee Rush keeps its own streak record.

Records stay in this browser on this site. Clearing site data erases them. If the browser blocks saving, new scores last until you reload. See the [solo records spec](specs/010-solo-records/spec.md) and [tracker](specs/010-solo-records/tasks.md).

## Wallet and scenery

- **Wallet** · After the first drive of a full commute, **Gas or Gamble** and **Midnight Hike** give you four seconds to choose **← Queue** or **→ Fast**. Check your cash after repairs. Press **Space** twice or tap **Skip** then **Confirm** to skip early. The first skip or unaffordable choice adds three seconds once. Running out of time skips gas. Check **Receipt** at the finish. Net earnings fund **Garage** upgrades in Random Day. Daily Commute always uses a stock car.
- **Scenery** · The **Look** button shows the current skyline. Press **T** or select **Look** to preview [Retro Sunset, Night Shift and Lake Effect](specs/005-commute-themes/spec.md). Choose with Left/Right, then Enter to apply or Esc to cancel. **Auto** follows the Toronto date or run code.

</details>

## About this project

This is an unofficial, independent game. The City of Toronto, the TTC, Metrolinx and the other organizations and businesses mentioned have no affiliation with the project and do not sponsor or endorse it.

The fares, fines, traffic rules and raccoon running the drive-thru are fictional. For real trips, follow posted signs and official travel information.

## Contributing

The [Speed Camera Hell spec](specs/013-speed-camera-hell/spec.md) and [tracker](specs/013-speed-camera-hell/tasks.md) cover the three camera events and the [POLICE encounter](specs/013-speed-camera-hell/spec.md#police--round-three-boss).

The [highway spec](specs/011-highway-chaos/spec.md) and [tracker](specs/011-highway-chaos/tasks.md) cover repeat 401 drives and playable 407 detours.

Start with the [commute spec](specs/001-commute-microgames/spec.md) and [task tracker](specs/001-commute-microgames/tasks.md). The [spec index](AGENTS.md#spec-index) links every design and tracker, including [Union Sprint](specs/007-union-sprint/tasks.md) and [mobile availability](specs/008-mobile-availability/tasks.md). The [contributing guide](CONTRIBUTING.md) covers the code map, [game checks](CONTRIBUTING.md#game-checks) and PR workflow. Use a separate `feature/` branch for every task, including docs.
