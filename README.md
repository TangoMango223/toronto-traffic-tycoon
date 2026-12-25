# [![Toronto Traffic Tycoon](docs/images/banner.png)](https://toronto-traffic-tycoon.vercel.app/)

Three hearts on the 401, one shot at the drive-thru and a backpack that takes up half the subway. I made this five-round pixel-art game for fun. It’s my personal hobby project about commuting in the Greater Toronto Area.

**[Play Toronto Traffic Tycoon](https://toronto-traffic-tycoon.vercel.app/)** on a laptop or desktop. Press **Enter** for today’s commute, or choose **Cheat Codes → Union** to start at Union Station.

[Mobile play](specs/008-mobile-availability/spec.md) is paused on phones and tablets, both online and offline. Touchscreen laptops still work.

## Screenshots

Pick a round, enter its code under **Cheat Codes** and choose **Play Code** to start there.

| 401 Express · `500007` | Parking · `500000` |
| :---: | :---: |
| ![A red car approaches the Kennedy exit in rush hour traffic on the 401.](docs/images/401-express.png) | ![Geese block the way to the last open spot at Downtown Green P.](docs/images/parking.png) |

| Coffee Run · `900000` | Speed Camera Hell · `500003` |
| :---: | :---: |
| ![A raccoon at the drive-thru waits for five more taps after the card is declined.](docs/images/coffee-run.png) | ![The speedometer reads 41 km/h inside the green band, one second before the camera flashes.](docs/images/speed-camera-hell.png) |

| TTC Sardines · `500005` | Union Sprint · `500017` |
| :---: | :---: |
| ![A commuter and backpack need to squeeze into two striped spaces on a packed train at Bloor-Yonge.](docs/images/ttc-sardines.png) | ![The board lights up for Barrie on platform 9 with eight seconds left to cross Union Station.](docs/images/union-sprint.png) |

## Play offline

1. Download and unzip the project, or clone this repository.
2. Open [`toronto-traffic-tycoon.html`](toronto-traffic-tycoon.html) in your browser. Keep `game.css` and the `js/` folder beside it.
3. Press **Enter** for today’s commute.

Once downloaded, the game runs without a server, build step or internet connection.

**Controls** · Move with the arrow keys or WASD. Press **Space** for the action on screen and **P** or **Esc** to pause. On a touchscreen computer, use the on-screen buttons. The game is silent and pauses when you switch away.

**[Instruction time](specs/009-instruction-timing/spec.md)** · Press **Enter** or choose **Start now** to skip the countdown. **Settings** on the title or pause screen lets you change the 10-second default or choose **Wait for me**. Coffee Rush shows instructions only on the first visit. [Timing checks](specs/009-instruction-timing/tasks.md)

## Choose a mode

Start **Daily Commute** directly or open **Game Modes** to see all five options. Keyboard shortcuts also work from the title screen.

| Mode | Shortcut | What you get |
| --- | --- | --- |
| Daily Commute | Enter | Five stops in order, with a new challenge at Toronto midnight |
| Random Day | R | Five shuffled stops with either TTC Sardines or Union Sprint |
| Coffee Run | C | One surprise at the raccoon’s drive-thru |
| Coffee Rush | H | Back-to-back challenges until you lose all three lives |
| 401 Only | **Game Modes** → **401 Only** | One random stretch of highway to practise |

## The five stops

Daily Commute follows this order. Random Day shuffles the stops and gives you one transit round. Each round advances even if you miss. Build a streak for extra points and finish with time and coffee to spare.

| Stop | How to pass |
| --- | --- |
| [401 Express](specs/002-driving/spec.md) | Cover 350 m in 16 seconds with at least one heart left. Follow your passenger’s exit number. Use Left/Right to change lanes and Up/Down for gas and brake. Watch for blinkers. Dodge a cut-in or honk with Space when prompted. |
| [Parking](specs/003-parking/spec.md) | Park in two of three lots. Follow the arrow on your red car. Tap Left or Right to line up with a **P** and wait at crossings. Hold Up or Down toward the space, then release in the stripes. Tap once for a gold **P**. If the rival beats you, follow the arrow to the other space. Remember your pillar. |
| [Coffee Run](specs/004-coffee-run/spec.md) | Follow the drive-thru cue to copy an order, count change or find the lowest tip. When **Watch** appears, follow the object. Choose when the prompt says **Pick**. |
| Speed Camera Hell | Use Up and Down to hit the green band for three of four flashes. Check the new target after each photo. |
| [TTC Sardines](specs/006-ttc-sardines/spec.md) | Fit yourself and your backpack on the striped squares. Rotate the bag with Space or Shift+Space, or tap **Turn**. |

### [Union Sprint](specs/007-union-sprint/spec.md) in Random Day

Look for your yellow hat. You have 15 seconds to catch the train.

1. Hold a direction to run. Go left for food or right for PRESTO. Press **Space** to order or tap. If you walk away before pickup, you still pay.
2. When the board flips, match the platform and destination. Press **Up** at the arrow, then alternate **Left** and **Right** on the stairs.
3. Board with five seconds to spare for a window seat. A missed train adds 47 minutes and the day continues.

## Share or replay a commute

Choose **Copy Card** on the results screen to share your score and code. On the title screen, **Cheat Codes** shows today’s code and five featured challenges. Select **Declined** for a single Coffee Run. The other four buttons start a full Random Day with your choice first.

| Featured button | Code | First challenge |
| --- | --- | --- |
| Parking | `500000` | Park at Downtown Green P on Boxing Day |
| Bloor | `500005` | Board at Bloor–Yonge with your backpack |
| Presto | `500006` | Time a PRESTO tap with Space at St George |
| Union | `500017` | Catch the Barrie train in Union Sprint |
| Declined | `900000` | Tap Space five times to pay |

For other runs, enter up to six digits in **Cheat Codes** and choose **Play Code**. Try `500014` for a reversing SUV at IKEA North York or `500644` to risk waiting for a hash brown before the train to Kitchener.

Press **Enter** on the results screen or choose **Replay** to keep the same mode. Entering a 401 practice code on the title screen starts a full Random Day. A Coffee Rush code starts a single Coffee Run.

## Personal records

Choose **Records** on the title screen to see your Daily Commute and Random Day bests, last 10 scores and replay codes, lifetime totals and three achievements. Every finished five-stop commute counts, including replays. Coffee Rush keeps its own streak record.

Records stay in this browser on this site. Clearing site data erases them. If the browser blocks saving, new scores last until you reload. See the [solo records spec](specs/010-solo-records/spec.md) and [tracker](specs/010-solo-records/tasks.md).

## Wallet and scenery

- **Wallet** · Use Left or Right for gas and insurance decisions. Space skips the gas stop. Check **Receipt** at the finish. Net earnings fund **Garage** upgrades in Random Day. Daily Commute always uses a stock car.
- **Scenery** · The **Look** button shows the current skyline. Press **T** or select **Look** to preview [Retro Sunset, Night Shift and Lake Effect](specs/005-commute-themes/spec.md). Choose with Left/Right, then Enter to apply or Esc to cancel. **Auto** follows the Toronto date or run code.

## About this project

This is an unofficial, independent game. The City of Toronto, the TTC, Metrolinx and the other organizations and businesses mentioned have no affiliation with the project and do not sponsor or endorse it.

The fares, fines, traffic rules and raccoon running the drive-thru are fictional. For real trips, follow posted signs and official travel information.

## Contributing

Start with the [commute spec](specs/001-commute-microgames/spec.md) and [task tracker](specs/001-commute-microgames/tasks.md). The [spec index](AGENTS.md#spec-index) links every design and tracker, including [Union Sprint](specs/007-union-sprint/tasks.md) and [mobile availability](specs/008-mobile-availability/tasks.md). The [contributing guide](CONTRIBUTING.md) covers the code map, [game checks](CONTRIBUTING.md#game-checks) and PR workflow. Use a separate `feature/` branch for every task, including docs.
