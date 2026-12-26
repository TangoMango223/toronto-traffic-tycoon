# 015 · Landscape mobile play

**Draft for Christine** · [Tracker](tasks.md) · [Findings and plan](plan.md) · [Current mobile pause](../008-mobile-availability/spec.md) · [Three-game playtest](../012-three-game-focus/spec.md)

Try the three active games with the phone held sideways. Keep the road, camera dial and café floor visible between the player's thumbs. The [current pause](../008-mobile-availability/spec.md) stays in place until Christine approves a change.

## From the first tap

- In portrait, show **Turn your device sideways to play** with a rotation cue. If the screen stays upright, suggest checking rotation lock. No clock runs behind the prompt.
- In landscape, offer **Play fullscreen** where supported and **Play in browser** everywhere. Either opens the title. If fullscreen fails, continue in the browser. Never require installation.
- Rotating upright during a run pauses the game and clears every held control. Turn back and tap **Resume** to continue the same round. Keep the same protection when leaving fullscreen or switching apps. Returning to the title or a menu preserves that screen.
- Keep Daily Commute, [Game Modes and Cheat Codes](../014-game-menus/spec.md), settings, help, results and replay usable by touch. Keep the three games' rules, timing, scores and seeds. Keep desktop shortcuts, narrow windows and touchscreen laptop controls as they are.

## Two-thumb sketch

These are instruction screens. Once play starts, the gesture hints disappear. Pause stays in the top right. Fullscreen moves into the pause menu during play.

```text
401 EXPRESS      ♥ ♥ ♥       420 / 750 m      15.0 s   [Ⅱ]
                    ↑ Markham Rd
             traffic     |     traffic
                         car
     ↔ swipe one lane                       [BRAKE] [GAS]
       tap road to honk

SPEED CAMERA HELL      3 / 4       6 clear             [Ⅱ]
          target           speed            flash
           45–49           65 km/h          1.8 s
                           BRAKE
     [   BRAKE   ]                         [    GAS    ]

COFFEE RUSH       Double double ready!         9.6 s   [Ⅱ]
         till      striped cup      till         504 →
                     player
     ↕ ↔ swipe to move                        [ GRAB ]
```

**401 Express** uses a sideways swipe for one lane, like the [lane changes in Subway Surfers](https://sybo.helpshift.com/hc/en/5-subway-surfers/faq/205-basics/?p=ios). Tap the road to honk. The other thumb can hold Gas or Brake through a lane change. Keep both pedals because a brake check and a late sprint need different inputs. A swipe must never honk, even if it ends over a pedal.

**Speed Camera Hell** keeps two large hold targets, Brake on the left and Gas on the right. Lift to coast. Keep the target, speed, countdown and streetcar release cue visible. During [POLICE](../013-speed-camera-hell/spec.md#police--round-three-boss), keep Brake in place for the stop, then tap the documents and the actual reply rows. Hide driving controls while answering.

**Coffee Rush** borrows the discrete steps of [Crossy Road](https://apps.apple.com/om/ipad/story/id1457977602). Flick in any cardinal direction for one tile. Swipe and keep the thumb down to keep walking at the existing repeat speed. Lift to stop. One fixed spot under the right thumb shows **Order**, **Donut** or **Grab** only when that action applies. Walking into the exit still boards the 504.

## What to try first

Teach each gesture on the [ready screen](../009-instruction-timing/spec.md). A tap on Start, Resume or a reply must never reach the scene behind it. Try both hands on a small phone with the browser bars showing. Make sure players can see the next hazard, the camera band and the right cup without moving their thumbs. Try the existing pads as an optional alternative for players who find swiping difficult.

## Decisions for review

Christine asked to explore landscape-only play, swipes, minimal buttons and fullscreen on phones. These choices are open.

1. Try landscape-only on both phones and tablets, with an explicit Resume after rotating back?
2. Try a road tap for Honk and swipe-and-hold for long café walks, with the existing directional buttons available in Settings?
3. Offer fullscreen on the first tap where available, with ordinary browser play as the fallback?
