# 019 · Smoother mobile motion and shared game components

**Draft for Christine** · [Plan](plan.md) · [Tracker](tasks.md) · [Three-game lineup](../012-three-game-focus/spec.md) · [Game](../../toronto-traffic-tycoon.html)

On a phone, the commute can feel slow or uneven even when a swipe registers immediately. Start with the view down the 401. Can you follow the cars as they approach, judge a gap and see the lane markings flow past at a steady pace?

Keep JavaScript and Canvas. First test whether drawing the same drive differently helps. Then make it easier to build the next minigame from the parts that already work.

## Sketch · the same half-second on the 401

On `500007`, the first row of cars starts 49 metres ahead. At 88 km/h the player covers 12.22 metres in half a real second on Hard, the original pace. The same interval covers 9.78 metres on Medium, the [default difficulty](../018-difficulty/spec.md). The sketch uses Hard. Each mark below represents one of 30 equally spaced frames. An **X** means the projected point where a tyre meets the road moved vertically on the drawing grid. A dot means it stayed on the same row.

```text
                     Start                    +0.5 s
Whole pixels         ·X·····X·····X····X····X····X·   6 changes
Half pixels          ···X··X··X·X··X··X··X·X··X·X·X  11 changes
Distance travelled   0 m ─────────────────── 12.22 m
```

This [calculation](plan.md#motion-sample) illustrates one possible source of uneven motion. It models one point on the road. A phone could also be missing frames, and drawing more pixels could make that worse. The first experiment should tell us which problem to tackle.

## What should feel different

| Playtest | Watch for | What must stay the same |
| --- | --- | --- |
| **401 Express** · `500007` | Watch the opening traffic without steering, then try a lane change while holding Gas. Cars, shadows and painted lines should move together without shimmer. | Distance at each game second, lane change time, collision boundaries, hearts and exit outcome. |
| **Speed Camera Hell** · `500003` | Watch the roadside posts and needle through a long pedal hold, a release and a flash. The speed and target must remain readable. | Target sequence, flash deadlines, speed at the flash, pass threshold and POLICE bonus. |
| **Coffee Rush** · `900006` | Compare a single step with a held walk. On visit three, watch the riders cross as you take the lower opening. | Step interval, tile occupancy, pickup, crowd contact, seat deadline and bonuses. |

Keep the handmade pixel edges, all three looks and reduced-motion behaviour. Preserve the existing swipes, buttons, keyboard controls, focus order and pause behaviour. No new settings or controls are proposed.

## How to judge the change

1. **Use the [#70 merge](https://github.com/TangoMango223/toronto-traffic-tycoon/commit/07b1df1e9b1c5db45367ba118f8d538433f10979) as the baseline.** Compare Medium with Medium on a fresh device, Hard with Hard at the original pace and Easy with Easy. Keep the same phone, code, look, browser mode and input sequence in each pair.
2. **Compare smoothness and pace separately.** Play both versions in alternating order. Record which is easier to follow, where any hitch appears and whether the challenge feels faster or slower. Check frame intervals alongside movement on screen. An average frame rate alone cannot settle this.
3. **Keep an improvement only where it helps.** Require a repeatable benefit on the affected physical phone, matching gameplay outcomes, sharp art and no repeatable frame pacing regression on the other supported devices tested. Record iPhone and Android results separately. Leave untested hardware open. If the issue cannot be reproduced or the new view adds judder, keep the current renderer and document the finding.

## Sketch · adding the next game

```text
Game registration ──► Game Modes, shortcuts, Cheat Codes, help
         │
         └──────────► Daily order and standalone launch
                                    │
                 shared clock, pause, replay and results
                                    │
                   ┌────────────────┴───────────────┐
              game rules                       game view
          seeded events, goals           scene, HUD, dialogue
                   │                                │
             round outcome              shared art and controls
```

A contributor should be able to add a game using existing controls by writing its rules, view, content and tests, then registering it once. The game owns its special encounters. The shared code handles launching, pausing, restarting, displaying common controls and collecting results.

Use **Coffee Rush** as the first example. The same registration must support one Daily visit and a standalone shift with lives and a streak. Try the same interface with Speed Camera Hell, whose final encounter runs on its own timer. Keep game-specific choices such as the goose race and the officer’s replies inside their respective games.

## Acceptance checks for reuse

- Register a test-only game with a unique code. Launch it from a menu, shortcut and code, include it in a test commute, pause, resume, finish and replay. Remove the registration and verify that all entry points disappear. No new game-specific branches in shared input, timing, menus or results. Keep the public lineup at three.
- A change to a game's menu tip or dialogue should stay in that game's data. Derive stop counts from the active playlist. Confirm a shared component works in two games before generalizing it.
- With identical seeds, difficulty and scripted inputs, compare challenges, score breakdown, ETA, receipts, copied cards and saved records against the baseline. Preserve the full lineup and existing saves. Opening the downloaded HTML still works without a server.

## Decisions for review

- **What should improve?** Christine described forward motion as less smooth on mobile and wants to keep Canvas. Leave controls and game speed unchanged during the trial.
- **Which build should we compare?** Christine requested the difficulty changes from [#70](https://github.com/TangoMango223/toronto-traffic-tycoon/pull/70). The [plan](plan.md#first-comparison) uses the merged clock on `develop` for both builds.
- **Where should the first trial stop?** Proposed for approval — measure all three games and try one reversible rendering change on the 401. Expand only if the comparison shows a benefit.
- **How far should the library go?** Proposed for approval — keep it internal, use Coffee Rush first and prove reuse in a second game. Defer public packages, a new build tool and changes to which games ship.
