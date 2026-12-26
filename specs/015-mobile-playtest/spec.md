# 015 · Android landscape play

**Approved for Android playtesting** · [Tracker](tasks.md) · [Findings and plan](plan.md) · [Current mobile pause](../008-mobile-availability/spec.md) · [Three-game playtest](../012-three-game-focus/spec.md)

Play the three active games sideways in an Android browser. Keep the road, camera dial and café floor visible between the player's thumbs, even with browser controls on screen. Start with Chrome on Android phones and check the layout on an Android tablet.

Christine approved Android play for the three-game build. This supersedes the [mobile pause](../008-mobile-availability/spec.md) for that configuration. See the separate [iPhone and iPad spec](../016-apple-landscape/spec.md) for Apple devices. Other mobile devices keep the notice.

## From the first tap

- In portrait, show **Turn your device sideways to play** with a rotation cue. If the screen stays upright, suggest checking rotation lock. No clock runs behind the prompt.
- In landscape, open the title directly. Offer **Fullscreen** when available. A tap requests fullscreen and then tries to keep the game sideways. If either request fails, keep playing in the space available. No installation or extra start screen.
- Returning to a portrait layout during a run pauses the game and clears every held control. Turn back and tap **Resume** to continue the same round. Keep the same protection when leaving fullscreen or switching apps. Keep the current menu and any typed code through a resize.
- Keep Daily Commute, [Game Modes and Cheat Codes](../014-game-menus/spec.md), settings, help, results and replay usable by touch. Keep the three games' rules, timing, scores and seeds. Keep desktop shortcuts, narrow windows and touchscreen laptop controls as they are.

## Playing with Android controls visible

- Keep Pause, the clock and touch controls clear of camera cutouts and the Android navigation bar in either landscape direction. Wide screens show more scenery. Keep steering distance and café step size consistent.
- Start swipes inside the scene. Never require a swipe from an edge where Android handles Back. If Back exits fullscreen during play, pause once and leave fullscreen off until the player asks again.
- Keep the game still under the player's fingers when the browser bars change height. Let menus scroll on short screens. When entering a Cheat Code, keep the field and Play Code reachable with the keyboard open.

## Two-thumb sketch

These are instruction screens. Once play starts, the gesture hints disappear. Pause stays in the top right. Fullscreen remains available from the pause menu on supported browsers.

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

- **Which platform first?** Christine chose Android first, with iPhone in a separate PR.
- **How should it play?** Christine supported landscape play with swipes, few buttons and a usable browser layout even without fullscreen.
- **Playtest controls** · Open directly on the title with optional fullscreen. Try a tap to honk and swipe-and-hold to walk. Check for accidental honks and missed pickup tiles before settling the gestures.
- **Implementation** · Christine approved the Android trial on this branch. Use swipes by default and include optional directional pads in Settings for playtesting. Christine handles production release.
- **Artwork** · Christine requested clearer pedal icons and a review of the three game icons. The pedals differ in shape and colour. Keep their labels visible when pressed.
