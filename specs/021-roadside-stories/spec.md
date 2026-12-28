# 021 · Speed Camera Hell · Roadside stories

**Ready for playtest** · [Tracker](tasks.md) · [Current POLICE bonus](../013-speed-camera-hell/spec.md#police--round-three-boss) · [Difficulty PR #77](https://github.com/TangoMango223/toronto-traffic-tycoon/pull/77)

**POLICE** “Six bucks for lunch? Can you take me there?”

**You** “To the diner?”

**POLICE** “No. To 2019.”

The officer just read the receipt you handed over. The next question depends on what you say. Keep the stop to three exchanges so players can discover a different joke on their next run without sitting through a longer scene.

## Sketch · rummage through the glove box

On replay `500003` the officer wants a 2019 receipt and ketchup. In this 568 × 250 capture on 6ix Hell, the receipt peeks out behind the TTC transfer and parking stub. Pull out the fob and licence to reach the ketchup.

| Open the compartment | Drag the bottle to the bottom right |
| --- | --- |
| ![The dashboard shows the requested pictures above loose objects.](../../docs/images/glove-box.png) | ![The Give to officer target lights up under the bottle.](../../docs/images/glove-box-ketchup.png) |

- Keep both named pictures visible. Use the eight game seconds from the difficulty update. Drag a front item straight to **Throw out** at bottom left or **Give to officer** at bottom right. Highlight the current destination and commit on release. Keep the item at its starting position until the pointer moves, then follow the pointer. Score on release, including during the last fraction of a second.
- A tap, click or release between the targets selects the item where it is. Highlight the suggested action. Let the player tap either button or drag again from the pile. On a keyboard, choose with left and right, press Space to select and use left to throw out or right to give. Describe the choices to screen readers.
- Keep both destinations visible from the start. A check marks each delivered item. Junk clears, a wrong delivery earns a quip and a discarded target returns to the top of its pile. Keep the same controls with reduced motion.
- Place the requested items in separate parts of the compartment. Easy covers one with a single object. Medium covers both with one each. Hard covers one with two and the other with one. 6ix Hell covers each with two. Extra junk conceals the route. A player following the clues needs three to six pulls. Leave enough of each picture visible to identify it.
- Freeze on pause or rotation. Cancel an interrupted drag without losing the object. Skip the search award on timeout and continue the same story.

## Six possible requests

Draw a pair together so the items set up a joke. Shuffle their locations and distractions independently. These are proposed writing samples. The player sees **POLICE** and the two item names. The story titles stay behind the scenes.

| Story | Bring me | A possible exchange |
| --- | --- | --- |
| Lunch special | 2019 receipt + Ketchup | “Six bucks for lunch?” → “With fries.” → “I'm going to need a minute.” |
| Rental listing | Condo fob + One mitten | “Who lives in the glove box?” → “A raccoon.” → “Does he know I'm showing the unit?” |
| Replacement service | TTC transfer + Car keys | “Are you the shuttle bus?” → “I've got four seats.” → “Great. I'll tell the first four hundred.” |
| Warehouse run | Costco card + Tire money | “What did you buy?” → “A shed.” → “Where's the car?” → “In the shed.” |
| Street parking | Green P stub + Car keys | “Was parking allowed?” → “Two signs said yes.” → “Did you ask the third one?” |
| Routine stop | Licence + Insurance | “Is this still your address?” → “I live on the 401 now.” → “Eastbound or westbound?” |

Keep one familiar paperwork stop in six. Try equal odds before filtering out an immediate repeat. Reuse existing drawings and give the condo fob, TTC transfer, car keys and Green P stub distinct silhouettes. Make the receipt long and the stub short. Check the two together in greyscale.

## Sketch · one receipt, two conversations

The original [officer](../../js/assets/police-dialogue.js) drew three unrelated questions in advance. Give each story an opening, two possible follow-ups and two possible closing questions. The **meaning of the answer** chooses the next question. Its button position and smile value can change without changing the story. Each answer still gets its own immediate response.

Here is the lunch story with the long-receipt officer. Smile values below are writing notes. Shuffle the four answers on screen.

**1 · POLICE asks “Six bucks for lunch? What did you get?”**

| You | POLICE replies | Smiles | Ask next |
| --- | --- | ---: | --- |
| A whole rotisserie chicken. | At that price I'd get two. | 2 | Where |
| A sandwich. | With fries? Don't tell me. | 1 | Where |
| Just the parking. | For how many seconds? | 0 | Parking |
| A photo of a sandwich. | Ah. The delivery fee. | 0 | Where |

**2 · Follow the player's lead**

| Branch | POLICE asks | You | POLICE replies | Smiles | Ask last |
| --- | --- | --- | --- | ---: | --- |
| Where | Can you take me there? | To the warehouse? | Yes. I need a pallet of 2019. | 2 | Time travel |
| Where | Can you take me there? | To the diner? | No. To 2019. | 1 | Time travel |
| Where | Can you take me there? | Only by streetcar. | I'll pack a lunch. | 0 | Lunch |
| Where | Can you take me there? | My car only goes forward. | Mine barely does that. | 0 | Time travel |
| Parking | Where did you park? | By the hot dog cart. | Did you save me one? | 2 | Lunch |
| Parking | Where did you park? | Outside the diner. | I miss that place. | 1 | Time travel |
| Parking | Where did you park? | In the bike lane. | Let's try that again. | 0 | Lunch |
| Parking | Where did you park? | In 2019. | You still have the spot? | 0 | Time travel |

**3 · Pay off the last answer**

Time travel asks what to bring back. Lunch asks about today. Each cell pairs what you say with the officer’s reply.

| POLICE asks | Favourite · 2 | Sensible · 1 | Wild · 0 | Wild · 0 |
| --- | --- | --- | --- | --- |
| What should I bring back from 2019? | A case of those prices. → “I'll need the van.” | The menu. → “For the archives.” | My hairline. → “Get in line.” | A clear DVP. → “Pick a real year.” |
| What's for lunch today? | Two Costco hot dogs. → “We're celebrating?” | A sandwich. → “I will bring the ketchup.” | The receipt. → “High in fibre.” | Half a parking spot. → “We'll split it.” |

The first player might hear the time machine joke. The next might claim they paid for parking and end up splitting a parking spot for lunch. A final reply can call back to a choice the player actually made. Keep generic lines available when they took another route.

### Same story, different officer

Keep the five visible props and their opening clues. On “What's for lunch today?” swap in one favourite for the officer. Keep a sensible way through every branch. A player who misses the local references can still earn three smiles.

| Prop | Favourite → response |
| --- | --- |
| Joke book | Toast and traffic jam. → “Spread it over six lanes.” |
| Stacked cups | Coffee and a backup coffee. → “Finally. A balanced meal.” |
| Clipboard | A sandwich. → “I will bring the ketchup.” |
| Detour map | Whatever's at the next exit. → “I packed for two days.” |
| Long receipt | Two Costco hot dogs. → “We're celebrating?” |

For the clipboard officer, offer “Leftovers.” → “Efficient.” as the one-smile alternative. Put the joke in the officer's response when a choice needs too much reading. Use one short question, four distinct answer buttons and a reaction in the existing space. Keep the clue visible. No extra taps, extra turns or smaller type to fit a gag.

## Rules to preserve

- **Fresh runs and replays.** For standalone New Run, choose a fresh practice seed whose requested pair differs from the preceding stop, even if the item order is reversed. Do this before play. A retry, a repeated Daily or an entered code bypasses that filter. Within a release, the same seed and level reproduce the pair, piles, item positions, officer and answer order for the same choices. Different choices may lead to a new branch. Keep the [course](../../js/course.js), camera photos and later café draws independent of the story.
- **Three chances.** Keep the smile values 2, 1, 0, 0 on every question. Cap smiles at three and play all three turns. A timeout earns zero and gets a neutral reply. After question one default to Where, after question two to Lunch, or the equivalent neutral path for that story. Never invent an answer for a silent player. End after the third reaction, even with three timeouts.
- **Same bonus.** Keep +150 each for braking, both requested items and three smiles, plus +50 once for finishing. Preserve the +500 ceiling, independent awards, one camera result and no extra fine or commute time. Keep the existing perfect-run joke, braking challenge, standalone finale and three-round Daily trigger. Shorter days and the preserved full lineup stay unchanged.
- **Difficulty belongs to [PR #77](https://github.com/TangoMango223/toronto-traffic-tycoon/pull/77).** At [30e13d2](https://github.com/TangoMango223/toronto-traffic-tycoon/commit/30e13d22b940785a60225a8f2dae1a50ce0df455), each question gets 8, 6, 5 or 4 game seconds on Easy, Medium, Hard or 6ix Hell. The glove box still gets 8 game seconds. On 6ix Hell, 4 seconds at 110% speed leaves about 3.6 real seconds to read and tap. Test the longest four choices at that pace. These values landed in `438a5d0`. Use the resulting clock and phase durations once. Start answer time only when all four replies are visible. Keep the reaction separate. Freeze time and choices on pause or rotation. Require a fresh press or tap after a transition.
- **Writing lives in the [dialogue asset](../../js/assets/police-dialogue.js).** Keep each choice with its reply, destination and personality preference. Give each item a stable ID, picture, label and quip. Have the [view](../../js/police-art.js) read the current request. Keep stories offline and independent of the drawing code.

## How to playtest

1. Try `500003` at every level that ships with #77. Check the familiar twelve-photo finish and a three-round Daily through the café. Compare the same seeded photos, times, pass result, wallet and next stop before and after. Verify all eight combinations of bonus checks, including a +50 finish.
2. Try all six pairs in both orders. Check each layer, both drop directions, missed drops, single and repeated taps, clicks, Space and burial depth on every difficulty. Throw out a target, select it again, give a decoy and recover. Let the timer expire with zero or one found. Check a document as a decoy and yesterday's distraction as a target. Confirm consecutive New Runs change the pair, then retry and reproduce it.
3. Follow every branch with each prop. Check four unique choices, a response per answer, valid destinations and exactly three questions. Take only sensible replies, earn three smiles early, miss a turn and time out throughout. Repeat the same choices after retry. Change just one answer and check the follow-up.
4. On a 568 × 250 phone, try the longest pair and replies at the shortest available timer. Test keyboard, touch, screen-reader labels, offline play, all looks and reduced motion. Check pause and rotation mid-search and mid-reply. Keep the existing 48 px mobile reply targets. Check both landscape safe areas and the first reply press after a fast drop. Ask a new player to point to both requested items and explain why the officer asked the next question.
5. Replace the fixed Licence, Insurance and three scripted replies in the [commute](../../tests/commute.test.cjs) and [mobile](../../tests/browser/android.spec.cjs) checks with the actual requests and branch choices. Keep at least one named replay with exact expected lines so a mismatched punchline fails the test.

## Decisions for review

- **Christine requested** funnier branching dialogue and different items to hand over. Draft the proposal first. Hold all gameplay and test changes while difficulty work is underway.
- **How often should paperwork return?** Recommend one familiar request in six and a different pair on successive standalone New Runs. Keep exact replays repeatable.
- **How far should the conversation branch?** Recommend three turns with two routes through the middle and two endings per story. Keep the existing five officers. The lunch story is the sample for tone and reading speed.
- **When can coding begin?** Christine authorized continuing in [PR #78](https://github.com/TangoMango223/toronto-traffic-tycoon/pull/78) after rebasing onto develop. Keep the six requests, three turns and five personalities. Use the merged [difficulty rules](../020-6ix-hell/spec.md).
- **How should the search get harder?** Christine found simple matching too easy and chose rummaging. She asked for a literal glove compartment with loose items pulled out slowly. The open door replaces the original matching tiles.
- **How do players know what to hand over?** Christine asked for a more obvious handoff. Show the next action once an item is selected. Keep both choices available and the hiding places unmarked.
- **How should the player pull?** Christine found the original downward drag confusing. She requested a single drag to the bottom left to throw out or bottom right to give to the officer. Keep tap and keyboard alternatives.
- **Should the animation use search time?** Christine found the move to the centre cost time. Let players control the speed of each drag and remove the automatic movement and delay.
