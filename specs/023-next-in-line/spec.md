# Coffee Rush · Who’s next?

[Tracker](tasks.md) · [Guide](../../README.md#coffee-rush) · [King Street](../022-king-street/spec.md) · Draft for local playtesting

**The regular in the red toque wants your coffee and your streetcar.** Follow one recognizable customer from the queue through pickup to the 504. You can get ahead of them at any point. You win by boarding with coffee, even if they board first.

## One Hard visit

    YOUR ORDER   ★ HOT                                  504 KING   10.5 s

      LEFT TILL                PICKUP RAIL                  RIGHT TILL
      HOT  ● ● ○           [ 1 ]   [ 2 ]   [ 3 ]           NEXT  ↑
        ↑ last spot                                           ↑
      regular ↖                 YOU                         clear

    ── glass doors ─────────── planter ─────────────── glass doors ──
         ↑ ↑ ↑               ← roller bag                    ↓
    ═══ LET RIDERS OFF ═══════════ 504 KING ══════════════ BOARD ═══

The diagram combines three moments. During play, only the current decision gets a large label. Keep the whole scene visible so players can look ahead.

### 1. Beat the batch

You draw a hot coffee with a star on its lid. The left barista is pouring a tray of three hot drinks. Two are spoken for. Tap Order at the last set of footprints before the regular gets there and the barista pours yours with the batch. The right barista is free, but has to start a fresh pot.

The barista waves while the slot is open. A shrinking bar and clock show the cutoff. The regular’s footsteps show where they are going. Sometimes they are already closer and the empty till wins. If you miss the batch, your ticket carries to the next pour. You can also peel off to the free till before paying. One purchase per visit. No automatic ride up the line.

### 2. Catch your drink in motion

The barista slides cups along three reachable positions on a single rail. Your star stays on the receipt. Line up with a cup and tap as it passes. A catch at the first position gives you more time. Following it towards the far end may put you beside the better café exit.

If the regular ordered first, their ring lid comes down the rail ahead of your star. Grabbing the ring makes you put it back, costing one beat. Each grab needs a fresh press. If your cup passes, it stops at the far end for one slower, two-handed pickup. Keep that recovery visible until collected or time runs out. No second identical cup waiting at the starting point.

### 3. Make the connection

The 504 follows its own timetable from the first frame. Overhead signs show which doors are unloading and when boarding ends. The regular heads for a door and takes a moment to step aboard. Follow them through the gap, or cut across to the other door. No door closes without warning.

After pickup, hold the action button to sprint. A straight sprint avoids skids. Release before a turn to plant your feet. Turning at speed slides one extra tile and costs one of three coffee marks. A collision also costs a mark, with brief protection against repeated hits. Show a skid arrow before a risky corner. On Hard and 6ix Hell an empty cup loses the delivery. The two-cup visit can lose its extra cup without ending the run. Keep the moving streetcar, both glass entrances and the balance finale.

## Four difficulty profiles

| Level | Line | Pickup | Street |
| --- | --- | --- | --- |
| Easy | Highlight the open spot. The regular gives you five seconds. | One slow cup. Generous end pickup. | Wide gap. Walking works. Spills cost points. |
| Medium | One regular contests the batch. | One other lid. A missed catch costs time. | One moving crossing. A clean walk can still win. |
| Hard | Read the tray and the approaching regular together. | Order depends on who paid first. Wrong grabs cost a beat. | Staggered boarding. Sprint to make up time. Keep coffee in the cup. |
| 6ix Hell | Two customers can claim different openings. | Mix similar lids with distinct shapes. Vary the gap between cups. | Read two crossing paths and plan a braking point. Only a clean route saves a late pickup. |

The four life counts stay at 5, 4, 3 and 2. In the first simulation, always starting left and repeatedly trying both ends of the rail still cleared all 500 opening Hard visits on the original clock. After that test the draft uses these provisional departure times. Each three wins shorten the visit until the fourth reduction. Only Coffee Rush changes.

| Difficulty | First visit → floor (game seconds) | Seconds per rail position | Sprint steps before skid risk |
| --- | --- | --- | --- |
| Easy | 15 → 11 | 0.78 | No skids |
| Medium | 13 → 11 | 0.57 | 4 |
| Hard | 10.5 → 9.2 | 0.44 | 2 |
| 6ix Hell | 9.75 → 9.15 | 0.36 | 1 |

On Hard and 6ix Hell, walking with a second cup takes longer. Sprint speed stays the same. A moving catch and the donut are alternative 100-point bonuses. Keeping the full delivery earns another 100 points or 200 for two drinks. Award bonuses only on boarding.

Keep the first Easy visit forgiving. Introduce a contested decision immediately on Hard. Daily uses one self-contained visit. Avoid stacking every variation on the first run.

## What to prove before shipping

- **A real choice.** Include seeds where the crowded line wins and others where the free till wins. On some visits the late catch should leave a better route than the early catch.
- **Readability.** Show the order, lid shapes, claimed spots and boarding arrows without relying on colour or audio. Keep keyboard and touch inputs equivalent. Allow releasing sprint while swiping. Test at the narrowest supported landscape size.
- **Fairness.** Give each seeded deal a route that works with ordinary input timing and only information visible to the player. Guarantee a recovery route for one missed catch on Easy and Medium. Never spawn a blocker on the player or close both boarding paths without notice.
- **Exploits.** Rerun the left-till, both-mats, right-door script adapted to the new controls. Compare with a player who reads cues. Track mistakes separately for the line, pickup, spills and late boarding. Reject a design where always sprinting, always walking, or hammering Grab wins every Hard shift.
- **Player feedback.** Start on Hard with code 900006. Compare a rushed first catch, a late pickup and the two-regular version on 6ix Hell.

## Decisions for review

- Christine found all three stages too easy and approved trying these mechanics together on a draft branch. Keep release and merge pending playtest.
- Does chasing the last spot feel worth the risk? Can players see when to brake and why they missed a cup?
