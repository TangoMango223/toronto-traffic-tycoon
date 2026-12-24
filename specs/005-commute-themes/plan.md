# Implementation plan · 005

[Spec](spec.md) · [Tasks](tasks.md) · [Play offline](../../toronto-traffic-tycoon.html)

## Choose the look

[Looks](../../js/looks.js) reads the Toronto daily code on the title screen and the current run’s seed during play, pause and results. The daily date rolls over at Toronto midnight. Replay keeps the original code.

| Input | Remainder 0 | Remainder 1 | Remainder 2 |
| --- | --- | --- | --- |
| Valid daily date, day of month modulo 3 | Retro Sunset | Lake Effect | Night Shift |
| Other codes, full number modulo 3 | Retro Sunset | Night Shift | Lake Effect |

The picker previews a draft. Apply stores a pin under `toronto-traffic-tycoon-look`. Auto removes it. Cancelling restores the saved choice. If storage fails the preference stays in memory. Garage data and the Rush record use separate keys.

## Draw the scene

[Main](../../js/main.js) synchronizes the look before rendering. [Sprites](../../js/sprites.js) draws the skyline. [Scene](../../js/scene.js) rebuilds it after a resize or look change and freezes snow under reduced motion. Each stop reads the active palette through the graphics object. A pin never feeds the challenge generator or changes the code.

## Verify

Run `node --test tests/looks.test.cjs` for calendar boundaries and code distribution. For a replay comparison use the same code, mode, date, starting profile and inputs under each pin. Check the actual deal and receipt as well as the finish label. See the [tracker](tasks.md) for screen sizes and remaining player checks.
