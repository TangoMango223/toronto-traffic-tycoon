# Mobile feasibility · 015

[Draft](spec.md) · [Tracker](tasks.md)

## What works today

I tested the build at `ce5b110` in Playwright Chromium and WebKit. I switched off the pause only in the browser's copy of [main.js](../../js/main.js). These are emulated touch viewports. A successful scripted tap says little about how a real thumb will feel.

All three games opened through Game Modes, accepted a touch control and returned to the title through Pause. Sizes below are rounded CSS pixels from the actual buttons over the canvas.

| Viewport | Pause | Pad height |
| --- | --- | --- |
| 320 × 568 | 22 × 22 | 44 |
| 390 × 844 | 27 × 27 | 54 |
| 568 × 320 | 20 × 20 | 29 |
| 844 × 390 | 25 × 25 | 36 |
| 768 × 1024 | 47 × 47 | 94 |
| 1024 × 768 | 38 × 38 | 71 |

- At 568 × 250, simulating reduced height from browser bars, Pause shrank to 16 × 16 and café pads to 23 high. The last Game Modes card extended below the initial view. Both engines completed an idle Daily Commute through the receipt and a successful touch café visit on `900006`.
- In Chromium at 568 × 320, timed touch holds cleared 12/12 on `500003`. Tapping both documents and the replies earned +500 for POLICE. Reply rows measured 41 high.
- Chromium accepted simultaneous Gas and steering on `500007`. During a viewport rotation with both touches still down, the car continued into a second lane and the clock advanced. Cancelling the touches cleared both. Rotating while holding Gas in cameras also let speed climb. A resize alone gives no protection if the browser keeps the touches alive.

## Implementation after approval

1. Keep [startup](../../js/main.js) responsible for the device check. Limit the experiment to the three-game build. Preserve the notice outside that scope. Use the current viewport for layout after identifying a mobile device. A short desktop window or an onscreen keyboard alone must never trigger a mobile pause.
2. Use [game.pause](../../js/game.js) for an active run, including instructions. Guard against toggling an already paused game back on. Clear pointer capture and gesture state on interruption, cancel and phase changes. Ignore stale releases. Test switching apps, exiting fullscreen and rotating in quick succession.
3. Give [the canvas](../../js/graphics.js) and [its button overlays](../../js/interface.js) one play area inside the safe insets. Keep the background full bleed. Aim for at least 44 × 44 CSS pixels per action, with gaps. Reflow short menus and results, including the four POLICE answers. Let dialogs scroll when needed. Keep code entry and Play Code reachable above the keyboard.
4. In [input.js](../../js/input.js), assign each pointer to the surface it starts on. Keep the existing press, hold and release paths. Try a 20 CSS pixel threshold along the dominant axis for a swipe. Recognize steering as soon as it crosses. A short stationary tap can honk on release. Ignore ambiguous drags. For café movement, try a short delay before holding through repeated steps so a flick cannot skip the pickup mat. Tune on hardware.
5. Run [mobile notice checks](../../tests/browser/mobile.spec.cjs) for the paused build. For the trial, extend touch coverage with real pointer sequences for swipes, simultaneous holds, cancellation, pause and rotation. Check all three codes, Daily, replay, saved records and offline launch. Repeat on an iPhone, Android phone and tablet before changing the default. Verify the desktop and touchscreen laptop suites unchanged.

## Fullscreen limits

A normal page load cannot reliably enter fullscreen. Call [requestFullscreen](https://developer.mozilla.org/en-US/docs/Web/API/Element/requestFullscreen) directly from a player tap when supported, then try [landscape lock](https://developer.mozilla.org/en-US/docs/Web/API/ScreenOrientation/lock) after success. Catch both failures independently. The rotation prompt works without either API. Do not loop on rejection or force re-entry after a player exits.

Plan for [iPhone Safari without canvas fullscreen](https://developer.mozilla.org/en-US/docs/Web/API/Fullscreen_API#browser_compatibility). Offer [Add to Home Screen → Open as Web App](https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/ios) as an optional way to reduce browser chrome. Check safe areas and gestures there too. No service worker or app installation is needed for the first browser trial.
