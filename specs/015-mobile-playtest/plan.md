# Android browser checks · 015

[Spec](spec.md) · [Tracker](tasks.md)

## Existing controls in Android profiles

I checked the build from `ce5b110` in Playwright Chromium. All three landscape profiles showed the pause notice and no game canvas. I then switched off the pause only in the test browser's copy of [main.js](../../js/main.js). Each profile opened all three games through Game Modes, accepted a tap on Honk, Brake or Up, and returned to the title through Pause.

| Emulated profile | Viewport | Pause | Sampled pad |
| --- | --- | --- | --- |
| Galaxy S5 | 640 × 360 | 23 × 23 | 93 × 33 |
| Galaxy S24 | 780 × 360 | 23 × 23 | 93 × 33 |
| Pixel 8 | 863 × 360 | 23 × 23 | 93 × 33 |

Measurements are rounded CSS pixels. Extra width alone did nothing for the height of the buttons. These tests cover existing taps. Swipes, system gestures, fullscreen, hardware performance and thumb reach still need validation.

## Earlier touch experiments

- At 568 × 250, simulating reduced height from browser bars, Pause shrank to 16 × 16 and café pads to 23 high. The last Game Modes card extended below the initial view. Chromium and WebKit completed an idle Daily Commute through the receipt and a successful touch café visit on `900006`.
- In Chromium at 568 × 320, timed touch holds cleared 12/12 on `500003`. Tapping both documents and the replies earned +500 for POLICE. Reply rows measured 41 high.
- Chromium accepted simultaneous Gas and steering on `500007`. During a viewport rotation with both touches still down, the car continued into a second lane and the clock advanced. Cancelling the touches cleared both. Rotating while holding Gas in cameras also let speed climb. A resize alone gives no protection if the browser keeps the touches alive.

## Android implementation

1. In [startup](../../js/main.js), allow Android play only with the three-game flag. Identify the device independently of viewport size. Follow [spec 016](../016-apple-landscape/spec.md) for Apple devices, keep the notice for unsupported mobile devices and preserve narrow desktop and touchscreen laptop play. Use the same check for offline and hosted starts.
2. Use [game.pause](../../js/game.js) only when playing, including instructions. Clear held inputs and pending taps on interruption. A burst of blur, visibility, fullscreen and orientation events must leave the game paused once. Restore the same clock and seed on Resume. A browser bar resize or opening the keyboard in a dialog must never start or pause a run.
3. Size [the canvas](../../js/graphics.js) and [overlaid buttons](../../js/interface.js) together. Use the same safe rectangle for art and input. Keep actions inside [Chrome's safe area](https://developer.chrome.com/docs/css-ui/edge-to-edge) with a [48 × 48 CSS pixel target](https://web.dev/articles/accessible-tap-targets) and space between neighbours. Test both landscape directions. Reflow compact menus, results and the four POLICE answers. Keep touch areas distinct from adjacent rows.
4. In [mobile.js](../../js/mobile.js) and [input.js](../../js/input.js), track each finger from its starting surface until release or cancellation. A steering swipe cannot take over a held pedal. Use a 20 CSS pixel threshold along the dominant axis and one lane per swipe. Honk only on a short stationary road tap. Ignore ambiguous drags and cancelled taps. In the café, use the existing 160 ms step interval to distinguish a flick from a held walk. Reuse existing movement and scoring rules.

## Fullscreen and orientation

A normal page load cannot reliably enter fullscreen. Call [requestFullscreen](https://developer.mozilla.org/en-US/docs/Web/API/Element/requestFullscreen) directly from a player tap when supported, then try [landscape lock](https://developer.mozilla.org/en-US/docs/Web/API/ScreenOrientation/lock) after success. Catch both failures independently. The rotation prompt works without either API. Do not loop on rejection or force re-entry after a player exits.

## How to verify the trial

| Check | Pass condition |
| --- | --- |
| Launch and rotate | Portrait blocks timers and shortcuts. Either landscape direction opens the title. Leaving a run clears touches, and Resume returns to the same challenge. |
| Browser controls | Try normal play, denied fullscreen, failed lock and Back from fullscreen. No clipped actions, abandoned holds or automatic retries. Check the numeric keyboard and all three listed codes. |
| Gestures | Use Chromium touch sequences for the [three scenarios](tasks.md). Check two simultaneous fingers, cancelled swipes and a fresh tap immediately after Resume. |
| Small and wide layouts | Repeat the profiles above plus 568 × 250 with reduced height and 1024 × 768 for a tablet. Verify legibility with browser bars visible and hidden. |
| Frame pacing | Use the [five-second drive sample](../../tests/browser/performance.cjs) on `500007`. Compare three runs before and after on the same Android phone in the same mode. Record average fps and 95th percentile frame interval. Investigate repeat samples above the project's 50 ms warning threshold. |
| Regression | Keep [notice tests](../../tests/browser/mobile.spec.cjs) for the disabled trial and other mobile devices. Verify desktop keyboard, touchscreen laptop, Daily, replay, saved records and offline start. |

The [Android browser suite](../../tests/browser/android.spec.cjs) covers the touch paths, orientation and fullscreen failures. Record Android version, browser, device, viewport and navigation mode for hardware trials. Check gesture navigation and three-button navigation. A desktop Chromium profile cannot validate Android's system UI or frame pacing.
