# Toronto Traffic Tycoon

Three hearts on the 401, one shot at the drive-thru and a backpack that takes up half the subway. I made this five-round pixel-art game for fun. It’s my personal hobby project about commuting in the Greater Toronto Area.

Play on a laptop or desktop. [Mobile play](specs/008-mobile-availability/spec.md) is paused for now. See the [availability tracker](specs/008-mobile-availability/tasks.md).

## Play offline

1. Download and unzip the project, or clone this repository.
2. Open [`toronto-traffic-tycoon.html`](toronto-traffic-tycoon.html) in your browser. Keep `game.css` and the `js/` folder beside it.
3. Press **Enter** for today’s commute. A run takes about 80 seconds.

Once downloaded, the game runs without a server, build step or internet connection.

**Controls** · Move with the arrow keys or WASD. Press **Space** for the action on screen and **P** or **Esc** to pause. On a touchscreen computer, use the on-screen buttons. The game is silent and pauses when you switch away.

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

Each round advances even if you miss. Build a streak for extra points and finish with time and coffee to spare.

| Stop | How to pass |
| --- | --- |
| [401 Express](specs/002-driving/spec.md) | Cover 350 m in 16 seconds with at least one heart left. Follow your passenger’s exit number. Use Left/Right to change lanes, Up/Down for gas and brake, and Space to honk. |
| [Parking](specs/003-parking/spec.md) | Park in two of three lots. Follow the arrow on your red car. Tap Left or Right to line up with a **P** and wait at crossings. Hold Up or Down toward the space, then release in the stripes. Tap once for a gold **P**. Remember your pillar. |
| [Coffee Run](specs/004-coffee-run/spec.md) | Follow the raccoon’s cue. Copy an order, count change or find the lowest tip. |
| Speed Camera Hell | Use Up and Down to hit the green band for three of four flashes. Check the new target after each photo. |
| [TTC Sardines](specs/006-ttc-sardines/spec.md) | Fit yourself and your backpack on the striped squares. Rotate the bag with Space or Shift+Space, or tap **Turn**. |

In Random Day, **[Union Sprint](specs/007-union-sprint/spec.md)** can take the transit spot. You're the yellow hat. Hold a direction to run. Go left for food or right to tap PRESTO with **Space**. When the departure board flips, head for the matching platform, press **Up** at the arrow, then alternate **Left** and **Right** on the stairs. Five seconds to spare gets you a window seat. A miss adds 47 minutes and the day continues.

## Share or replay a commute

Choose **Copy Card** on the results screen to share your score and code. Open **Cheat Codes** on the title screen to see today's code. Choose a featured challenge to start it immediately, or enter a code and choose **Play Code**.

| Code | First challenge |
| --- | --- |
| `500000` | Park at Downtown Green P on Boxing Day |
| `500005` | Board at Bloor–Yonge with your backpack |
| `500006` | Time a Presto tap with Space before boarding |
| `500017` | Catch the Barrie train in Union Sprint |
| `500644` | Risk waiting for a hash brown before the train to Kitchener |
| `900000` | Your card was declined. Tap Space five times to pay |

Press **Enter** on the results screen or choose **Replay** to keep the same mode. Entering a 401 practice code on the title screen starts a full Random Day. A Coffee Rush code starts a single Coffee Run.

## Wallet and scenery

- **Wallet** · Use Left or Right for gas and insurance decisions. Space skips the gas stop. Check **Receipt** at the finish. Net earnings fund **Garage** upgrades in Random Day. Daily Commute always uses a stock car.
- **Scenery** · Press **T** or tap **Look** to preview [Retro Sunset, Night Shift and Lake Effect](specs/005-commute-themes/spec.md). Choose with Left/Right, then Enter to apply or Esc to cancel. **Auto** follows the Toronto date or run code.

## About this project

This is an unofficial, independent game. The City of Toronto, the TTC, Metrolinx and the other organizations and businesses mentioned have no affiliation with the project and do not sponsor or endorse it.

The fares, fines, traffic rules and raccoon running the drive-thru are fictional. For real trips, follow posted signs and official travel information.

## Contributing

Start with the [commute spec](specs/001-commute-microgames/spec.md) and [task tracker](specs/001-commute-microgames/tasks.md). See the [Union Sprint tracker](specs/007-union-sprint/tasks.md), [spec index](AGENTS.md#spec-index) for each round and the [contributing guide](CONTRIBUTING.md) for the code map, tests and PR workflow. Use a separate `feature/` branch for every task, including docs.
