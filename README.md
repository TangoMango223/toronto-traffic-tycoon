# Toronto Traffic Tycoon

I made **Toronto Traffic Tycoon** for fun as a personal hobby project. It’s a five-round pixel-art commute through the Greater Toronto Area, with three hearts on the 401, one shot at the drive-thru and a backpack that takes up half the subway.

**Unofficial and independent.** This game has no affiliation with the City of Toronto, the TTC, Metrolinx or any other organization or business it mentions. None of them sponsor or endorse it.

The local references are part of the joke. The fares, fines, traffic rules and raccoon running the drive-thru are fictional. For real trips, follow posted signs and official travel information.

## Play offline

Open **[toronto-traffic-tycoon.html](toronto-traffic-tycoon.html)** in a browser and press **Enter** for today’s commute. A run takes about 80 seconds. Keep `game.css` and the `js/` folder beside the HTML file. You don’t need a server, a build step or an internet connection.

Choose a mode on the title screen or use its keyboard shortcut.

| Mode | Shortcut | What you get |
| --- | --- | --- |
| Daily Commute | Enter | Five stops in order, with a new challenge at Toronto midnight |
| Random Day | R | The same five stops shuffled |
| Coffee Run | C | One surprise at the raccoon’s drive-thru |
| Coffee Rush | H | Back-to-back challenges until you lose all three lives |
| 401 Only | Select **401 ONLY** | One random stretch of highway to practise |

Use the **arrow keys** or **WASD** to move and **Space** for the action shown on screen. Touch controls appear on touchscreens. Press **P** or **Esc** to pause and resume. The game is silent and pauses when it loses focus.

## The five stops

Each round shows its controls and advances automatically, even if you miss. Build a streak for more points. You earn a finish bonus for coffee left in the cup and time saved.

1. **[401 Express](specs/002-driving/spec.md)** — Cover 350 m in 16 seconds. Three collisions cost you the round. Tap Left or Right to change lanes, hold Up for gas or Down to brake, and press Space to honk. Follow your passenger’s route number at the splits.
2. **[Parking](specs/003-parking/spec.md)** — Park in two of three lots. Line up with a **P**, wait for the aisle to clear, then **hold Up or Down and release inside the stripes**. Remember your pillar for the trip back.
3. **[Coffee Run](specs/004-coffee-run/spec.md)** — Read the cue before you act. You might need to copy an order, count exact change or find the lowest tip while the raccoon watches.
4. **Speed Camera Hell** — Hold Up to accelerate or Down to brake. Keep the needle in the green band for at least three of the four flashes. The target changes after each photo.
5. **[TTC Sardines](specs/006-ttc-sardines/spec.md)** — Fit yourself and your backpack on the two striped squares before the doors close. Space swings the bag clockwise, Shift+Space swings it back, and the **TURN** pads do the same on touchscreens.

## Replay a commute

Select the number in the top-left corner of the title screen, enter a code and choose **Play Code**. These codes work in the current build.

| Code | First challenge |
| --- | --- |
| `500000` | Park at Downtown Green P on Boxing Day |
| `500005` | Board at Bloor–Yonge with your backpack |
| `500006` | Time a Presto tap with Space before boarding |
| `900000` | Your card was declined. Tap Space five times to pay |

Use **Copy Card** on the results screen to share your score and code. For another attempt, press **Enter** or choose **Replay**. Replay keeps the mode, too. Entering a 401 practice code from the title screen starts a full Random Day, and a Coffee Rush code starts a single Coffee Run.

## Wallet and scenery

During a full commute, use Left or Right for gas and insurance decisions. Space skips the gas stop.

At the finish, **Receipt** shows where your money went. Positive net earnings from full commutes fund **Garage** purchases. Daily Commute uses a stock car. Random Day uses the upgrades and insurance premiums saved in your browser. All prices are fictional.

Press **T** or tap **Look** on the title screen to preview [Retro Sunset, Night Shift and Lake Effect](specs/005-commute-themes/spec.md). Use Left/Right or A/D, then Enter to apply or Esc to cancel. **Auto** picks a look from the Toronto date or run code. Changing the scenery leaves challenges and prices alone.

## Editing the game

Start with the [commute spec](specs/001-commute-microgames/spec.md) and [task tracker](specs/001-commute-microgames/tasks.md). For round-specific work, see [Driving tasks](specs/002-driving/tasks.md) and [Coffee Run tasks](specs/004-coffee-run/tasks.md). [AGENTS.md](AGENTS.md) covers team roles, the full spec index and the PR workflow.

The HTML loads classic scripts in order with `defer`. Keep that order when adding dependencies. `js/main.js` connects input, game state and rendering in the animation loop.

| File | What to edit |
| --- | --- |
| `js/course.js`, `js/game.js` | Commute codes, round order, transitions and scoring |
| `js/input.js`, `js/interface.js`, `game.css` | Keyboard and touch input, menus, layout and results |
| `js/drive.js`, `js/highway.js`, `js/dashboard.js` | Driving rules, road layout, signs and dashboard |
| `js/wallet.js`, `js/pitstop.js` | Money, upgrades, insurance and fuel stops |
| `js/parking.js`, `js/parking-art.js` | Lots, parking timing, art and pillar recall |
| `js/coffee.js`, `js/coffee-deck.js`, `js/coffee-till.js` | Drive-thru challenges, controls and payouts |
| `js/coffee-window.js`, `js/coffee-board.js`, `js/coffee-hud.js` | Drive-thru art and prompts |
| `js/cameras.js` | Speed targets, flash timing and gauge |
| `js/sardines.js`, `js/sardines-scene.js`, `js/sardines-hud.js` | Boarding puzzle, crowd and Presto reader |
| `js/graphics.js`, `js/looks.js`, `js/sprites.js`, `js/scene.js`, `js/streets.js` | Canvas drawing, themes, sprites and scenery |

Run the required commute checks from the project root with Node.js.

```sh
node --test tests/commute.test.cjs
```

Run all test suites, including parking, themes and TTC boarding, with the same test runner.

```sh
node --test tests/*.test.cjs
```
