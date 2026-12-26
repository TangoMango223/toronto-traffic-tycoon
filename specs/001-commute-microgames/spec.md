# 001 · Five ways to be late

**Playable** · [Plan](plan.md) · [Tasks](tasks.md) · [Playtest](quickstart.md) · [Play offline](../../toronto-traffic-tycoon.html)

**Toronto Traffic Tycoon** appears on the title screen, browser tab and copied score card. Open the game offline with `toronto-traffic-tycoon.html`.

The README and **How to Play** identify the game as an unofficial hobby project. The README also explains that the organizations mentioned have no affiliation with the game and that its prices and rules are fictional.

During the [three-game playtest](../012-three-game-focus/spec.md), **Enter** starts one drive, cameras and a café visit. **1** starts up to three standalone drives. The five-stop Daily Commute and **R** shuffle below apply to the full lineup. A bad round adds consequences to the receipt and the day continues.

![Original commute storyboard](storyboard.png)

The [storyboard](storyboard.png) and [art prompt](storyboard-prompt.md) document the original camera angles and High Park ending. [TTC Sardines](../006-ttc-sardines/spec.md) now fills the fifth slot. The original HTML review is a historical snapshot.

## Player stories and acceptance scenarios

### US1 · Daily Commute · P1

I want to race a friend through the same ridiculous day. This gives us a fair comparison.

- Start with Enter or Daily Commute. On the same Toronto calendar day, two new runs have identical lane gaps, parking spaces, orders, camera targets and boarding layouts.
- The next Toronto midnight changes the next daily code. An existing run and its replay keep the original code.
- Use the [Daily schedule](../011-highway-chaos/spec.md) for five stops. A second 401 replaces cameras, and a third replaces Parking with an earlier return drive. Coffee and TTC keep their slots. Even a player who misses every prompt gets all five and an honest result.

### US2 · Five different reflexes · P1

I want each cut to make me react differently. Test each challenge by trying the correct move and deliberately missing once.

| Round | Player action | Clock | Pass | What goes wrong |
| --- | --- | --- | --- | --- |
| [401 Express](../002-driving/spec.md) | Steer, brake, honk and follow the passenger’s exit number. | 33 s | Reach 750 m with a heart left | Speed loss, repairs or a scenic detour |
| [Parking](../003-parking/spec.md) | Line up with a P, hold Up or Down, then release inside the stripes. | 13 s overall | 2 of 3 lots | A reversing SUV, a rival or a ticket |
| [Coffee Run](../004-coffee-run/spec.md) | React to one of 20 challenges or five special events. | Varies by card | Clear the one prompt | A lap latte, accidental gravy or a 900% tip |
| Speed Camera Hell | Use gas and brake to keep the dial in the marked band at each flash. | 12 s | 3 of 4 photos | A speeding fine or an angry queue for crawling |
| [TTC Sardines](../006-ttc-sardines/spec.md) | Move with the arrows. Rotate the bag with Space or Shift+Space. | 12 s on the door clock | Cover both striped squares at once | The train leaves without you |

**Round instructions.** Show the goal and the first control together. Use arrows for directions. Name the key or the matching touch button for actions. When the action changes, replace the old cue. For example, Coffee Run goes from **HOLD SPACE** to **RELEASE IN STRIPES**. Keep answers hidden until play. Show extra controls when they matter, such as the stair steps after reaching the platform in Union Sprint. How to Play gives the shared controls at a glance.

The two-second preview, active clock and result card advance automatically. Gas, insurance and an empty tank can add timed decisions. After the five rounds, a parking reminder can ask for the pillar code. These prompts do not count as extra rounds.

### US2a · Double Double Trouble

Each commute gets one surprise. Press **C** for a single practice visit or **H** for Coffee Rush, a three-life streak challenge. The [Coffee Run spec](../004-coffee-run/spec.md) covers the deck, exact tips, penalties, prizes and Rush timing.

### US3 · Random Day and replay · P1

I want to be surprised on a second run. A fresh Random Day shuffles five stops with either TTC Sardines or [Union Sprint](../007-union-sprint/spec.md) as the transit stop. Replay and Restart preserve the mode and seed. Entering a code from the title screen restores the base schedule. Old practice road codes open Random Day and old Rush codes open one Coffee Run. Only Daily Commute, Random Day and Coffee Run display a number on their results and share cards. The disaster card shows the score and outcomes. The receipt itemizes costs and delays.

The title screen features **Union Sprint** and **Coffee Rush**. Each shortcut starts the same game as its Game Modes entry, with no code required. Enter still starts **Daily Commute** when no button has focus.

Start **Daily Commute** directly from the title screen. **Game Modes** groups the two commutes and Coffee Rush separately from seven single games. Play 401 Express, Parking, Coffee Run, Speed Camera Hell, TTC Sardines, Union Sprint or [Gas Run](../002-driving/spec.md#us10--gas-prices-the-other-gta-sport-player-feedback-dec-24) directly. New Run keeps the selected game. Gas Run has a fixed target and offers Replay. **Replay Codes** shows today's code, manual entry, examples and the first stop and length before launch. Back or Escape closes either menu without starting a run.

The [featured codes](../006-ttc-sardines/spec.md#special-commute-codes-on-the-title-screen) fill the entry field. Select **Play Code** to launch. Try `500000` for Parking, `500005` for Bloor–Yonge, `500006` for a Presto tap, `500017` for Union Sprint or `900000` for Card Declined. Only the last one is a single visit.

Press **T** or choose **LOOK** to [change the scenery](../005-commute-themes/spec.md). A pin stays local. When comparing Random Day receipts, use the same upgrades, premium and Toronto date. The code fixes the challenges while Friday pay and first-of-month rent follow the day of play.

### US4 · One-handed and interrupted play · P2

I want to play without a physical keyboard. On a touch display, only controls relevant to the current challenge appear. Releasing a pad or switching rounds clears any hold. P, Escape or the pause button freezes all clocks. Losing focus pauses play. Resuming preserves the current task.

## Requirements and success measures

- FR-01 / US1, US3. Generate a repeatable daily run and a shuffled alternative offline. Never read a new seed midway through a run.
- FR-02 / US2. Give each round a distinct scene, input rule, readable goal, timer, visual reaction and end condition. A held key cannot enter repeated coffee arrows.
- FR-03 / US1, US2. Carry score, streak, coffee, costs and delays across rounds. Reaching zero coffee costs the remaining coffee bonus. It never skips a scene.
- FR-04 / US3. Count each round once, including a timeout. Show a final card with a replay path and a fresh shuffle.
- FR-06 / US2. Display the live cash balance in dollars and cents, using the same format as the receipt. Label the last photo with its captured speed, target range and outcome while the dial tracks the next target. Show the four readings in order at the end. The flash fades after 0.18 seconds even on the final shot. Pause freezes it.
- FR-07 / US3. Show gameplay points, coffee and time bonuses, and the wallet adjustment where applicable. Keep the scoring formula. Enter and the Replay button retry the run. Space during play cannot dismiss the final card.
- FR-05 / US4. Keep cues visible on desktop and portrait touch layouts. Reset input on pause, between rounds and on replay. Continuous Coffee Run holds can start during READY.
- SC-01. A run with no inputs reaches the card in under 90 seconds without any Continue prompts.
- SC-02. A scripted player can clear every round. Identical codes reproduce content in the same version.
- SC-03. A first-time player can identify what to do before the first scored action. Validate this with the next human playtest.

## Proposal for review · Photos, souvenirs and a rematch

These ideas are independent. Each fits inside the existing round and result clocks. Keep the same controls, deals, pass rules, points and wallet entries.

### 1 · Give Speed Camera Hell a photo strip

On code `500003`, coast through the first flash. The camera catches you at 77 in a 30–50 zone. The dial immediately switches to 60–80 and says **OK** while the game bills you $65. Both messages are accurate, but they refer to different moments.

The **LAST PHOTO** banner shows the recorded speed, the old band and the consequence together, for example **77 / 30–50 / $65 FINE**. The dial, countdown and next target stay in place. The four readings appear below the dial at the end of the round.

The remaining proposal is to illustrate each print with a pixel ticket for speeding, a passing bicycle for crawling or a grinning driver for a clean shot. Keep the pass tally visible and the strip static with reduced motion.

**Playtest** · After the first flash, ask which speed earned the fine and what to aim for next. After the fourth, ask which shot the player wants back.

### 2 · Turn the final card into a souvenir

Give each of the five rows a small pixel stamp based on what happened. Keep the name, tally and PASS or MISS text. Draw a full cup or a spill for Coffee Run. For TTC Sardines, put the yellow backpack inside the train window on a pass. On a miss, leave it on the platform while a goose rides away wearing the commuter’s hat. Use a train ticket for Union Sprint when it takes the transit slot.

Reveal the stamps in route order, with all actions available immediately. Show them together when motion is reduced. Keep the copied text card and itemized receipt intact. Test the longest venue names at 320 px before drawing all the variants.

**Playtest** · Ask players to describe their funniest stop from the card. Check that they can still find their code and replay as quickly as before.

### 3 · Offer a personal rematch on Daily Commute

When the player chooses **Replay** after a missed stop, pick the first miss in route order. Use that stop’s existing preview to remind them of the previous result, for example **LAST TIME 2/4** beside the camera goal. Keep the action cue visible. If they pass this time, mark the result **REDEEMED**. If stamps are enabled, give that stamp a gold border. The rest of the run plays as usual.

Compare only consecutive completed attempts at the same daily code in this session. A restart cannot replace a completed result. Skip the prompt after a clean sweep, on a fresh code or outside Daily Commute. No extra saved data or points.

**Playtest** · Compare voluntary replays with and without the reminder. Ask what the player intends to do differently before the retried stop starts.

### Visual defects to fix separately

Offline Chrome checks on `47e4c44` used a 960 × 600 desktop and a 390 × 844 emulated touch viewport. These are observations from scripted runs. The player questions above still need a human playtest.

- **Floating antenna** · On the portrait 401 (`500007`) and camera (`500003`) skylines, a gap separates the CN Tower mast from the deck. In `js/sprites.js`, the mast is 42 pixels tall while the deck moves with sky height. Connect them using the deck position and check all three looks after rotating the screen.
- **Lingering flash (resolved in T022)** · On `500003`, both a 1/4 miss and a 3/4 pass still showed a pale overlay 1.2 seconds after the final photo. The flash now expires after 0.18 seconds during results and freezes on pause.

## Future design decisions

Tray balancing and parking signs now appear inside existing rounds. Streetcar timing, clearing a snowy windshield and dodging a garage gate remain possible additions.

## Decisions for review

Christine asked for fewer words before each round, during play and in How to Play. Keep the existing timers, controls and scoring.

| Topic | Current build | Earlier or proposed alternative |
| --- | --- | --- |
| Daily Commute | One to three drives across five stops each Toronto day | A fixed daily route with identical challenges |
| Random Day | Shuffle all five once | A marathon with repeats and rising speed |
| Drive-thru | One surprise per commute, with a separate Rush mode | Inch through a queue without spilling coffee |
| Fifth game | TTC Sardines | High Park crossing or balancing a tray over potholes |
| Failure | Keep all five rounds and record the consequences | End the day when the cup empties |
| Camera feedback | Live dial and a short message | Try the last photo and four-print recap first? |
| Finish art | Five text rows | Add outcome stamps and visual jokes to the rows? |
| Daily replay | Repeat the same route | Highlight one previous miss for a personal rematch? |

If the roster grows to ten, should a commute include every round or sample five?
