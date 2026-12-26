# 012 · Three-game focus

**Active for playtesting** · [Tracker](tasks.md) · [Game](../../toronto-traffic-tycoon.html) · [Design principles](../../.specify/memory/constitution.md)

Christine wants to improve the instructions and feel of three games before reopening the rest. Give each game a direct start from the title. Keep the existing standalone rules and scores.

| Game | Goal | Title shortcut |
| --- | --- | --- |
| [401 Express](../002-driving/spec.md) | Dodge traffic and reach 350 m in 16 seconds with a heart left. | Enter |
| [Speed Camera Hell](../001-commute-microgames/spec.md) | Stay in the target band for three of four flashes. | 2 |
| [Coffee Rush](../004-coffee-run/spec.md#coffee-rush-from-the-customer-side) | Order, collect the right cup and catch the streetcar. | 3 or H |

## Availability

- Show these three games on the title with keyboard and touchscreen laptop controls. Keep Look, Settings, How to play, fullscreen, pause, restart and the [mobile notice](../008-mobile-availability/spec.md). Key 1 also starts the drive.
- Pause Daily Commute, Random Day, Parking, Coffee Run, Gas Run, TTC Sardines and Union Sprint. Hide the old menus, replay codes, Garage and commute Records. Block paused games through shortcuts and alternate starts too.
- Keep Replay and New Run within the selected game. Keep the Coffee Rush streak record. Leave commute history, saved funds, upgrades and replay codes intact.

## Restore the full game

Set `threeGameFocus` to `false` in [main.js](../../js/main.js) and reload the local game or rebuild the site. Check the original title, shortcuts, replay codes and saved records. Both configurations use the same game files and storage keys.

## Decisions for review

Christine approved a temporary feature flag for 401 Express, Speed Camera Hell and Coffee Rush. Keep the games independent for this playtest. Christine decides when to restore other modes.
