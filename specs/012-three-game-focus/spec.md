# 012 · Three-game focus

**Active for playtesting** · [Tracker](tasks.md) · [Game](../../toronto-traffic-tycoon.html) · [Design principles](../../.specify/memory/constitution.md)

Christine wants to improve the instructions and feel of three games before reopening the rest. Start a standalone game through [Game Modes](../014-game-menus/spec.md) or its title shortcut. Keep the existing standalone rules and scores.

| Game | Goal | Title shortcut |
| --- | --- | --- |
| [401 Express](../002-driving/spec.md) | Dodge traffic and reach 750 m in 33 seconds with a heart left. | 1 |
| [Speed Camera Hell](../013-speed-camera-hell/spec.md) | Clear 75% of flashes. Standalone always reaches the round-three POLICE boss. Daily draws one to three rounds. | 2 |
| [Coffee Rush](../004-coffee-run/spec.md#coffee-rush-from-the-customer-side) | Order, collect the right cup and catch the streetcar. | 3 or H |

## Standalone 401 Express

Start with one drive. After a pass or miss, choose **Next Drive** for a fresh road, **Replay** to repeat this round, or **Title** to leave. After drive three, **New Run** starts again at one. Show the drive number and passes so far. Each drive scores separately with three fresh hearts. Keep only the earlier roads and pass tally for the current series. The ready card, results and receipt show the same round number. Restart and Replay keep the round, traffic events and destination. Use the same stock car, time and traffic as Daily. Skip the 407 and fuel stops.

Every drive uses the same [highway events](../011-highway-chaos/spec.md#road-events). Stay in traffic through the exit at 750 m. The third result offers New Run without any extra challenge.

## Daily Commute

Press Enter or select **Daily Commute** to play the three games above, once each, in table order. Use the Toronto date for the daily challenge. Replay and Restart repeat the same route. No repeat drives, 407 detours, fuel stops, insurance decisions or extra café visits during this playtest.

The last stop is one 15-second Coffee Rush visit. A miss still leads to the three-result scorecard. Keep three lives and streak records for standalone Rush. Use a temporary wallet and leave five-stop records and garage savings untouched.

## Availability

- Show these three games inside Game Modes with keyboard and touchscreen laptop controls. Keep Look, Settings, How to play, fullscreen, pause, restart and the [mobile notice](../008-mobile-availability/spec.md).
- Pause Random Day, Parking, Coffee Run, Gas Run, TTC Sardines and Union Sprint. Keep only the three listed Cheat Codes. Hide the old menus, Garage and commute Records. Block paused games through shortcuts and alternate starts too.
- Keep Replay and New Run within the selected game. Keep the Coffee Rush streak record. Leave commute history, saved funds, upgrades and replay codes intact.

## Highway verification

The [road tests](../../tests/highway-chaos.test.cjs) compare the same road across Daily, standalone and Replay. Check three independent drives, then confirm that Daily advances directly to cameras.

## Restore the full game

Set `threeGameFocus` to `false` in [main.js](../../js/main.js) and reload the local game or rebuild the site. Check the original title, shortcuts, replay codes and saved records. Both configurations use the same game files and storage keys.

## Decisions for review

Christine approved a temporary feature flag for 401 Express, Speed Camera Hell and Coffee Rush. Christine confirmed Daily Commute stays available with only these three games. The order and single café visit are starting points for playtesting. Christine wants up to three standalone drives and consistent highway rules across modes. On Dec 26 she replaced the third-drive exception with random traffic events on every drive. Christine decides when to restore other modes.
