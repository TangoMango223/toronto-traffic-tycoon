# [![Toronto Traffic Tycoon](docs/images/banner.png)](https://toronto-traffic-tycoon.vercel.app/)

Can you survive the 401, dodge a $65 ticket and still catch the 504 with a double double in hand?

**[Play Toronto Traffic Tycoon](https://toronto-traffic-tycoon.vercel.app/)** · [Play offline](#play-offline) · [Share a challenge](#share-a-challenge) · [Cheat Codes](#cheat-codes) · [Controls and settings](#controls-and-settings) · [Release notes](#release-notes)

Play on a desktop, laptop or [Android device, iPhone or iPad in landscape](#mobile-controls). Touchscreen laptops keep their on-screen controls. Other phones and tablets show a [mobile pause notice](specs/008-mobile-availability/spec.md). This guide covers the `develop` build. The live game follows releases from `main`.

Choose **Settings → Difficulty** on the title screen. **Medium** is the default. Try **Easy** for lighter traffic, wider speed targets and a highlighted batch spot. **Hard** runs at full speed. **6ix Hell** gives you two hearts, a packed café and the tightest catch window.

| Level | Game speed | 401 hearts | Photos needed out of 12 | Café lives in standalone |
| --- | --- | --- | --- | --- |
| Easy | 75% | 5 | 6 | 5 |
| Medium | 90% | 4 | 8 | 4 |
| Hard | 100% | 3 | 9 | 3 |
| 6ix Hell | 110% | 2 | 11 | 2 |

**First time playing?** Choose **Settings → Instruction time → Wait for me**. Find the arrows beside your car, the marked speed range or the footprints in the café. Tap **Start now** when you’re ready.

## Release notes

### Dec 30, 2026

- **Coffee Rush** — Catch the sliding cup or go for the donut. Walk through either café door.
- **King Street** — Dodge suitcases, let riders off and board the 504. Carry two cups on visit four.
- **On the 504** — Balance through four jolts in Daily and every fifth visit. Beat your best five-visit score.

Open **Settings → Release notes** from the title or pause screen to read these highlights offline. See the [full changelog](CHANGELOG.md) for earlier releases and fixes.

## Daily Commute

Tap **Daily Commute** or press **Enter** on the title screen. Drive once, face one to three rounds of cameras, then make one 15-second café run. A miss still gets you to the next stop. Players on the same difficulty get the same route until midnight in Toronto.

| [401 Express](#401-express) | [Speed Camera Hell](#speed-camera-hell) | [Coffee Rush](#coffee-rush) |
| :---: | :---: | :---: |
| ![Three hearts left as the red car approaches a gap between trucks and cones on the 401.](docs/images/401-traffic.png) | ![The dial reads 54 km/h in a 50–60 school zone with 0.8 seconds to the flash.](docs/images/camera-school-zone.png) | ![John heads for the clear right door while riders leave the 504 on the left.](docs/images/coffee-rush.png) |
| Reach 750 m in 33 seconds with a heart left. | Clear the photo target shown before the first flash. | Order, grab your cup and catch the 504. |

Your final score combines play points with bonuses for the coffee left in your cup and time saved. Open **Receipt** for the breakdown, including repairs and tickets. Your wallet resets each run. Choose **Replay** to try the same route again.

### Share a challenge

Send [toronto-traffic-tycoon.vercel.app](https://toronto-traffic-tycoon.vercel.app/) in a message. Apps that support link previews can show the sunset banner, game title and a short description. The link opens the title screen.

- **Race a friend today.** Pick the same difficulty, then both start **Daily Commute** before midnight in Toronto. At the finish, tap **Copy Card** and paste your score and receipt into the chat. The card is plain text, so send the game link separately.
- **Repeat a specific challenge.** Send one of the three [Cheat Codes](#cheat-codes) and your difficulty with the link. For example, enter `500003` under **Cheat Codes → Play Code** to face the same twelve camera flashes.

## Game Modes

Open **Game Modes** to practise one game, or press its shortcut on the title screen.

| Key | Standalone game | How long you play |
| --- | --- | --- |
| **1** | [401 Express](#401-express) | Up to three drives. Each starts with full hearts. |
| **2** | [Speed Camera Hell](#speed-camera-hell) | All three rounds, twelve photos and a surprise after the last flash. |
| **3** or **H** | [Coffee Rush](#coffee-rush) | Keep catching streetcars until you run out of lives. |

### 401 Express

The car accelerates on its own. Tap **← / →** to change lanes. Hold **↑** for gas or **↓** to brake. **Space** can make a lane camper move or stop a cut-in. Watch the rage meter if you lean on the horn.

Check your passenger’s exit number at the first split. The final sign appears with 160 m left on Easy, 130 m on Medium, 100 m on Hard or 75 m on 6ix Hell. Follow the green arrows. Line up early for **100 points**. A wrong exit costs three minutes and spares your hearts.

The highway can widen to nine lanes. Expect one or two events on Easy, two or three on Medium, two to four on Hard and four to six on 6ix Hell. High beams can overlap other hazards. When the Costco vans signal, expect a second cut-in. If a pickup fills your mirror with high beams, stay out of its lane for half a second. When an ambulance appears, clear the lane marked with a cross.

After a standalone drive, **Replay** repeats that road and **Next Drive** gives you a fresh one, even after a miss. After drive three, **New Run** starts back at one.

### Speed Camera Hell

Hold **↑** to speed up or **↓** to brake. Match the sign when the camera flashes. Both ends of the range count. Too fast costs **$65**. Too slow misses the photo without a fine. Check **Last** for the previous result while the dial shows the next target.

Each round has four photos. The bands shrink and the flash timer drops from **3.0** to **2.6** to **2.4 seconds**. Clear **50%** on Easy, **65%** on Medium, **75%** on Hard or **90%** on 6ix Hell. Round up once for the whole course. On Medium, five clears out of eight fall short and six pass. Easy skips special photos.

| Watch for | What to do |
| --- | --- |
| School Zone | Stay in range for the entire last 0.6 seconds. |
| Spadina Streetcar | Release both pedals for the last 0.3 seconds. |
| Don Valley Dip | Leave room for the downhill speed boost. A short brake tap can save the photo. |

<details>
<summary>Round three spoiler · What happens after photo twelve?</summary>

![A POLICE cruiser appears in the mirror after twelve perfect photos. The officer wants a picture too.](docs/images/camera-police.png)

**POLICE** pulls you over every time you reach the twelfth flash, even after a perfect run.

1. **Pull over.** When the marker reaches the stripes, hold **↓** to stop in the bay.
2. **Dig for both items.** Look for the two pictures above the glove compartment. Drag junk to **Throw out** at the bottom left. Drag a match to **Give to officer** at the bottom right. You can also tap an item, then tap its destination. On a keyboard, choose with **← / →**, press **Space**, then press **←** to throw out or **→** to give. You have eight game seconds. Higher difficulties bury the items deeper.
3. **Earn three smiles in three questions.** The items start the conversation and your answers change the next question. Look at what the officer is holding for a clue. Press the arrow beside a reply or tap it. You get eight game seconds per question on Easy, six on Medium, five on Hard and four on 6ix Hell. A sensible reply earns at least one smile. The officer’s favourite earns two.

**New Run** gives you a different request. **Replay** keeps the items, their hiding places and the officer. Try a different answer to hear another joke.

Earn **50 points** for finishing plus **150** for each successful part, up to **500**. The stop adds no fines or commute time. Your photo score still decides whether you passed.

</details>

### Coffee Rush

1. **Beat the red toque.** Move to the footprints under **Last Spot** and press **Space** or tap **Order** before the countdown runs out. Your $2 double double goes into the current batch. If the regular is closer, try **Fresh Pot**. You can change lines until you pay. **Next Pot** has the longest wait.
2. **Match the lid.** Find the shape beside your name. Stand under any of the three rail positions and press **Space** or tap **Catch** as your cup passes. The regular’s cup can come first. Grabbing the wrong lid or reaching too soon ties up your hands. Missed it? Follow the cup to the end and **Grab** it there. Lifting it takes time.
3. **Make the 504.** Hold **Space** or **Sprint** on straight runs. Release it before turning or you’ll skid in the direction of the yellow arrow. Exit through either glass door. Watch the door clocks and step down at **↓**. The regular takes a moment to board. You can follow them or switch doors on the sidewalk.

**Five visits on King Street** · Visit three brings riders getting off the 504. Carry two drinks on four and balance on board on five. Misses advance the visit count. Daily gives you one visit with the rail and ride.

| Watch for | What to do |
| --- | --- |
| Sliding cup | Catch your drink in motion for **+100**. The first spot saves time. A later one can leave you closer to the clear door. |
| Last donut | Head left and press **Space** or tap **Donut** while the coffee brews for **+100** instead of the catch bonus. |
| Full cup | Avoid bumps and skids for **+100** or **+200** with two drinks. Your first spill drops the extra drink if you have one. Otherwise it costs one of three bars. On Hard and 6ix Hell you lose the delivery if the cup runs dry. |
| Riders and deliveries | Wait for riders to clear the up arrows or try the other door. A delivery van can block part of the sidewalk. |
| Destination sign | A short turn leaves without you. Wait for **504 KING**. When cars bunch up, board at the clear door or wait for the next car. At last call, one door shuts early. |
| Sudden stops | Use **← / →**, horizontal swipes or arrow buttons to bring the pointer back into the stripes. Each second you finish inside earns **+50**, up to **+200**. Boarding time and ETA freeze during the ride. |

Bonuses count only if you board. The ride cannot cost you a life. The browser saves your longest streak and best complete five-visit score separately for each difficulty when storage is available.

The visit clock shortens every three wins until you reach the minimum at 12 wins.

| Level | First visit → minimum | Challenge |
| --- | --- | --- |
| Easy | 15 → 11 seconds | One slow cup. No skids. |
| Medium | 13 → 11 seconds | Watch for a second lid and brake before long turns. |
| Hard | 10.5 → 9.2 seconds | Doors close at different times. Walking with coffee slows you down. |
| 6ix Hell | 9.75 → 9.15 seconds | Two regulars race you. Cup spacing varies and even a short sprint can skid. |

## Cheat Codes

Open **Cheat Codes**, choose a challenge or type its six digits, then select **Play Code**. These are the three codes available during the playtest.

| Code | Game | What you can practise |
| --- | --- | --- |
| `500007` | 401 Express | Find Markham Road, exit 383, in the same traffic. |
| `500003` | Speed Camera Hell | Check the first sign. On Hard, aim for 83–97 km/h. Repeat all twelve targets, events and the same finale. |
| `900006` | Coffee Rush | On Hard, race left for the batch and catch the star. Try the fresh pot on visit two and the right streetcar door on three. |

## Controls and settings

The times in this guide follow the game clock. On Easy, a 15-second café visit lasts 20 real seconds. On Medium the opening 13 seconds last about 14.4 real seconds. Instruction time always runs at normal speed.

The browser remembers your difficulty. Restart, Replay and Next Drive keep it. Return to the title screen to change it. Check **Receipt** or **Copy Card** to compare scores at the same difficulty.

- **How to play** on the title screen shows the controls for all three games. On mobile, it follows your choice of swipes or buttons.
- **Move** with the arrow keys or **WASD**. Press **Space** for the action on screen. Touchscreen laptops have on-screen controls.
- **Pause** with **P**, **Esc** or the pause button. **Restart** takes Daily Commute back to the 401. In standalone 401 Express, it repeats the current drive. The game is silent and pauses when you switch away.
- **Start early** with **Enter** or **Start now**. In **Settings**, change the 10-second instruction timer or select **Wait for me**. Coffee Rush shows instructions only on the first visit.
- **Change your order name** in **Settings → Player name** on the title or pause screen. Pick **John Smith** or **Jane Smith**. The browser remembers your choice when it can save settings.
- **Change the skyline** with **T** or **Look** on the title screen. Preview with **← / →**, apply with **Enter** or cancel with **Esc**. **Auto** follows the Toronto date or run code.

### Mobile controls

Turn your phone or tablet sideways. If your browser supports fullscreen, tap the fullscreen icon on the title screen or choose **Fullscreen** while paused. Rotating upright, leaving fullscreen or switching apps pauses a run. Return to landscape and tap **Resume**.

**Android** · If the game stays on the rotation prompt, turn on **Auto-rotate** and turn your device sideways again.

**iPhone and iPad** · If the screen stays upright, turn off Rotation Lock in Control Center. You can play directly in Safari. For more screen space, choose **Share → Add to Home Screen**, enable [Open as Web App](https://support.apple.com/guide/iphone/turn-a-website-into-an-app-iph42ab2f3a7/ios) if offered, then launch the game from its icon.

| Game | How to play |
| --- | --- |
| 401 Express | Swipe left or right for one lane. Tap the road to honk. Hold the red Brake or green Gas pedal with your other thumb. |
| Speed Camera Hell | Hold Brake on the left or Gas on the right. Lift to coast. At the roadside stop, hold Brake. Drag junk to the bottom left and requested items to the bottom right. Tap a reply to answer. |
| Coffee Rush | Swipe one tile or swipe and hold to keep walking. Tap Order, Catch, Donut or Grab. Hold Sprint with a second finger and release before turning. Lean left or right on the ride. |

Prefer arrows? Choose **Settings → Movement → Buttons** on the title or pause screen.

## Play offline

1. Download the [develop ZIP](https://github.com/TangoMango223/toronto-traffic-tycoon/archive/refs/heads/develop.zip) and unzip it, or clone this repository.
2. Open [`toronto-traffic-tycoon.html`](toronto-traffic-tycoon.html) in your browser. Keep `game.css` and the `js/` folder beside it.
3. Tap **Daily Commute**, press **Enter** or choose **Game Modes**.

Once downloaded, the game runs without a server, build step or internet connection.

## Where did the other games go?

The [three-game playtest](specs/012-three-game-focus/spec.md) pauses Random Day, Parking, Coffee Run, Gas Run, TTC Sardines, Union Sprint and the old replay list. Your five-stop records and Garage savings stay in this browser. The 407 and fuel stops are also on hold.

<details>
<summary>Full lineup reference · original five-stop routes, screenshots and replay codes</summary>

These menus and codes apply only when the three-game playtest is switched off. For example, `500003` starts a five-stop commute here. In the [current playtest](#cheat-codes), it starts twelve speed cameras.

## Screenshots

| 401 Express | Parking |
| :---: | :---: |
| ![A red car approaches the Kennedy exit in rush hour traffic on the 401.](docs/images/401-express.png) | ![Geese block the way to the last open spot at Downtown Green P.](docs/images/parking.png) |

| Coffee Run | Speed Camera Hell |
| :---: | :---: |
| ![A raccoon at the drive-thru waits for five more taps after the card is declined.](docs/images/coffee-run.png) | ![The speedometer reads 41 km/h inside the green band, one second before the camera flashes.](docs/images/speed-camera-hell.png) |

| TTC Sardines | Union Sprint |
| :---: | :---: |
| ![A commuter and backpack need to squeeze into two striped spaces on a packed train at Bloor-Yonge.](docs/images/ttc-sardines.png) | ![The board lights up for Barrie on platform 9 with eight seconds left to cross Union Station.](docs/images/union-sprint.png) |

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

### [401 Express and the 407](specs/002-driving/spec.md)

Use the [same driving controls](#401-express) on each visit.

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

### [Standalone Coffee Rush](specs/004-coffee-run/spec.md#coffee-rush-from-the-customer-side)

Press **H** to play with three lives. The full lineup keeps the original café with the [same controls](#coffee-rush) and donut bonus. The events and window seat race are exclusive to the three-game playtest.

### [Speed Camera Hell in the five-stop commute](specs/001-commute-microgames/spec.md#us2--five-different-reflexes--p1)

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

Records stay in this browser on this site, grouped by difficulty. Existing records are under Hard. Clearing site data erases them. If the browser blocks saving, new scores last until you reload. See the [solo records spec](specs/010-solo-records/spec.md) and [tracker](specs/010-solo-records/tasks.md).

## Wallet and scenery

- **Wallet** · After the first drive of a full commute, **Gas or Gamble** and **Midnight Hike** give you four seconds to choose **← Queue** or **→ Fast**. Check your cash after repairs. Press **Space** twice or tap **Skip** then **Confirm** to skip early. The first skip or unaffordable choice adds three seconds once. Running out of time skips gas. Check **Receipt** at the finish. Net earnings fund **Garage** upgrades in Random Day. Daily Commute always uses a stock car.
- **Scenery** · The **Look** button shows the current skyline. Press **T** or select **Look** to preview [Retro Sunset, Night Shift and Lake Effect](specs/005-commute-themes/spec.md). Choose with Left/Right, then Enter to apply or Esc to cancel. **Auto** follows the Toronto date or run code.

</details>

## About this project

I made Toronto Traffic Tycoon for fun. It’s my independent pixel-art hobby project about the joys of commuting in the Greater Toronto Area.

### Trademark disclaimer

The game uses real names and brands for local colour and humour. All trademarks belong to their respective owners. The City of Toronto, the TTC, Metrolinx and the other organizations and businesses mentioned have no affiliation with this project and do not sponsor or endorse it.

The fares, fines, traffic rules and raccoon running the drive-thru are fictional. For real trips, follow posted signs and official travel information.

## License

The [MIT License](LICENSE) covers this project’s original code, artwork, dialogue and documentation. Feel free to remix the game, share it or use it commercially. Include the copyright and permission notices in copies or substantial portions of the project.

## Contributing

Found a bug or have a suggestion? [Open a GitHub issue](https://github.com/TangoMango223/toronto-traffic-tycoon/issues/new). For a bug, include the game, device, browser and steps to reproduce it. If you used a Cheat Code, include it too.

Start with the [contributing guide](CONTRIBUTING.md) for the code map, [game checks](CONTRIBUTING.md#game-checks) and [release workflow](CONTRIBUTING.md#vercel-deployments). Use a separate `feature/` branch and worktree for each task, including docs. Target `develop` with your PR.

See [Spec 019](specs/019-mobile-motion/spec.md) for visual instructions, mobile motion and shared components. Follow the [tracker](specs/019-mobile-motion/tasks.md).

[Spec 021](specs/021-roadside-stories/spec.md) covers the glove compartment and branching officer dialogue for Speed Camera Hell. [Tracker](specs/021-roadside-stories/tasks.md).

| Current playtest | Tracker |
| --- | --- |
| [Three-game Daily Commute](specs/012-three-game-focus/spec.md) | [012](specs/012-three-game-focus/tasks.md) |
| [Game Modes and Cheat Codes](specs/014-game-menus/spec.md) | [014](specs/014-game-menus/tasks.md) |
| [401 Express](specs/002-driving/spec.md) and [road events](specs/011-highway-chaos/spec.md#road-events) | [002](specs/002-driving/tasks.md) · [011](specs/011-highway-chaos/tasks.md) |
| [Speed Camera Hell](specs/013-speed-camera-hell/spec.md) and [round-three bonus](specs/013-speed-camera-hell/spec.md#police--round-three-boss) | [013](specs/013-speed-camera-hell/tasks.md) |
| [Coffee Rush](specs/004-coffee-run/spec.md#coffee-rush-from-the-customer-side) | [004](specs/004-coffee-run/tasks.md) |
| [Coffee Rush on King Street](specs/022-king-street/spec.md) | [022](specs/022-king-street/tasks.md) |
| [Coffee Rush · Who’s next?](specs/023-next-in-line/spec.md) | [023](specs/023-next-in-line/tasks.md) |
| [Difficulty](specs/018-difficulty/spec.md) | [018](specs/018-difficulty/tasks.md) |
| [6ix Hell](specs/020-6ix-hell/spec.md) | [020](specs/020-6ix-hell/tasks.md) |
| [Instruction timing](specs/009-instruction-timing/spec.md) and [device support](specs/008-mobile-availability/spec.md) | [009](specs/009-instruction-timing/tasks.md) · [008](specs/008-mobile-availability/tasks.md) |
| [Android landscape play](specs/015-mobile-playtest/spec.md) | [015](specs/015-mobile-playtest/tasks.md) |
| [iPhone and iPad landscape play](specs/016-apple-landscape/spec.md) | [016](specs/016-apple-landscape/tasks.md) |

The [spec index](AGENTS.md#spec-index) also covers the [five-stop commute](specs/001-commute-microgames/spec.md) and its [tracker](specs/001-commute-microgames/tasks.md).
