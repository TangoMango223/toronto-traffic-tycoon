# 005 · Three looks for the GTA commute

**Playable · December 24, 2026** · [Plan](plan.md) · [Tracker](tasks.md) · [Play the current build](../../toronto-traffic-tycoon.html)

The [original six-look sketch](lineup.png) includes three unused concepts. The picker offers the three looks below plus Auto.

Press **T** or tap **LOOK** on the title screen. Retro Sunset keeps the original striped sun. Night Shift puts the red coupe under a thin moon and cyan windows. Lake Effect brings snowbanks and a near-white morning. April Showers, Dome Day, Ravine Run and event looks remain outside this release.

## US1 · Give me a different drive every day · P1

I want to open the game and see what kind of day Toronto is having before I press Enter.

| Look | What I notice on the 401 | Detail I remember at the next stop | Sample line |
| --- | --- | --- | --- |
| **Retro Sunset** | Current striped sun, peach clouds, violet skyline | Red and cream awning, warm brick and dusk reflections | Golden hour. Hour two. |
| **Night Shift** | Crescent moon, cyan windows and a violet band on the CN Tower | A glowing OPEN sign casts a blue strip across the raccoon's counter | Even the raccoons work nights. |
| **Lake Effect** | Pale sun, roof caps, blue shadows and plowed banks behind the rails | Frost bites into the window corners. Two paw prints interrupt it. | The plow just did your driveway. Again. |

Night Shift and Lake Effect use the 401 ready and result cards for arrival, clean-run and delay lines. The original look keeps the route’s radio introduction. Directions, warnings and outcomes take priority.

### Colour keys

Read left to right from the top of the sky to the pavement. Use the accent on scenery in small doses. Preserve the extra pink and orange bands in the original sunset.

| Theme | Upper sky | Horizon | Near towers | Asphalt | Accent |
| --- | --- | --- | --- | --- | --- |
| Retro Sunset | `#41388C` | `#FFE585` | `#44396D` | `#443E58` | `#FFAB66` |
| Night Shift | `#090E32` | `#5845B5` | `#191D50` | `#252947` | `#50E7FF` |
| Lake Effect | `#87BEDB` | `#FFFDF3` | `#466589` | `#41566D` | `#D8FAFF` |

## US2 · Surprise me or let me keep a favourite · P1

Start on **Auto**. Show **LOOK** at the top left with a miniature skyline, the active theme name and a dropdown arrow. Keep the title, road art and controls sharp on high-density screens. Keep all launch buttons and shortcuts, including Coffee Rush. The visual release covers US1–US3. US4 stays a separate playtest.

- **Daily Commute.** Use the Toronto date encoded in the daily code. Rotate the three looks by day of the month. Midnight updates the next Daily preview. A run already underway keeps its look. The cycle, spelled out:

| Day of month mod 3 | 1 | 2 | 0 |
| --- | --- | --- | --- |
| Daily look | Lake Effect | Night Shift | Retro Sunset |

So December 24 (mod 3 = 0) is Retro Sunset, December 25 is Lake Effect, December 26 is Night Shift.
- **Random Day and Quick Coffee.** Give all three looks an equal chance, fixed by the code. **401 Only** shows the same look as the matching Random Day. Other entered codes without a valid daily date use the same three-way draw. Never require location, weather data or a connection.
- **Choose a favourite.** Tap LOOK or press T on the title. Preview Auto and all three named choices with a thumbnail and a name. Left/Right or A/D cycles, Enter or Apply saves, Escape or Back discards. Tapping a tile previews it. Return focus to LOOK on close. Keep launch shortcuts inactive while picking. All looks are free.
- **Remember my choice.** A pinned look follows me across modes, retries and reloads on this browser. If saving fails, keep it for this session. Auto restores the code's look. Keep the preference separate from garage and wallet data.
- **Share a commute.** Two players on Auto see the same world for the same code in the same release. A pin changes only local presentation. Show the active look alongside the code on the finish card, with a pin marker if applicable. Never alter the code, route, order, prices or results to match a pin.

## US3 · Make every stop feel like the same day · P1

| Screen | What changes | What stays unmistakable |
| --- | --- | --- |
| Title and 401 | Sky, tower lights, skyline depth, shoulders, rails and road | Red coupe, traffic silhouettes, orange cones, green signs, lane markings and blockers |
| Yorkdale | Lot surface, tree islands, kerbs and edge details such as snowbanks or fallen leaves | Empty bay with a bordered P, arrow, parked cars and aisle |
| Coffee Run | Wall, striped awning, light through the window and the small prop from US1 | Raccoon silhouette, cream action panel, arrow order, cup, tray and timer |
| Speed Camera Hell | Same skyline through the windshield, matching dash trim | Target range, needle, OK/BRAKE/GAS text, countdown and flash |
| TTC Sardines | Station posters, window reflections and platform tiles | Striped target pair, yellow cap and closing-door cue |
| Gas, insurance, pause, receipt, garage and code entry | Carry the accent in trim and headings where legible. Use the current title look in the garage. | Prices, focus outline, selection, controls and totals |

Keep the current dark ink, cream text, gold selection, mint success and red danger cues. Give every cue a shape, word or boundary. Keep snow behind the traffic and reflections clear of lane markings. A night road must reveal a blocker at the same distance as Sunset. Weather sits behind action, freezes on pause and becomes static with reduced motion. No flash on scene changes. Lake Effect gets extra contrast paranoia: it is near-white, which is where white geese, cream panels and pale cues go to die, so every gameplay element on that look carries a dark outline or shadow and is checked in greyscale first.

[Parking](../003-parking/spec.md) outlines both stop posts against the snow. [TTC Sardines](../006-ttc-sardines/spec.md) uses themed station posters, window reflections and platform tiles. The striped target pair, yellow cap and closing-door cue retain their gameplay colours.

## US4 · Let the season fight back later · P2

The [driving proposals, US9](../002-driving/spec.md#us9--themes-and-seasons-future-step) and [Coffee Run variations, US8](../004-coffee-run/spec.md#us8--seasons-at-the-window--p2) propose rule changes. Keep those as a separate playtest after the art pass. If enabled, the **code** sets the condition. Preview its name and effect in the existing ready beat even when a different look is pinned. Keep all affected hazards and cues visible under every look.

| Condition | 401 playtest | Coffee playtest |
| --- | --- | --- |
| Night Shift | A lit arrow board redirects one lane. Headlights pick out the open gap. | Sleepy handoff with a preview of its slower motion |
| Lake Effect | Replace a truck with a plow. Mark a patch of ice and preview the longer stop. | Extend the marked braking distance |
| Retro Sunset | Current road rules | Current card rules |

Keep a reachable route and a winning input path for every deal. Introduce each change only when the relevant challenge exists. No new fees, upgrades or penalties in the visual release.

## Acceptance checks for the visual release

- [ ] Compare all three 401 frames with labels hidden. A player can tell Retro Sunset, Night Shift and Lake Effect apart and still pick out the red car, upcoming gap and route number.
- [ ] Check all 15 theme and round combinations on a 320 px and 390 px portrait screen and a landscape desktop. Repeat in greyscale. Verify cues, touch targets and text remain clear at each deadline.
- [x] On Auto, try codes 261224, 261225 and 261226, then replay 261225 after midnight. Verify the expected sequence and the original winter replay.
- [ ] Replay one Random Day code under all three pins with identical inputs and starting wallet. Compare the deal, signs, hazards, timers, charges, results and final balance. Check the same road in 401 Only and a separate Quick Coffee replay.
- [ ] Apply and cancel with keyboard and touch. Test reload, blocked storage, returning to Auto, no accidental start and no changes to the garage. Confirm Enter, R and C still launch directly from the title.
- [x] Open the game offline. Pause mid-round, switch orientation and resume. Check the skyline, dialog colours, particle positions and controls for stale art or a skipped cue.

**Player review** · Check the parking posts against snow and the striped TTC targets under each look. The visual release uses TTC Sardines in the fifth slot. US4 remains a separate experiment.
