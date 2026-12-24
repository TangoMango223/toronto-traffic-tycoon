# 007 · Union Sprint

**Draft for player review · December 24, 2026**  
[Tracker](tasks.md) · [Play the current build](../../toronto-traffic-tycoon.html)

Your GO train leaves in twenty seconds. The platform number appears at the last possible moment, because that is how Union Station works. Sprint through the concourse, dodge the suitcases, and get through the right door before it closes. Approved by Christine, Dec 24, 2026.

## US1 · The platform reveal · P1

I want the panic of the board flipping to my platform with everyone moving at once.

- The round opens in the concourse under the departure board. My train shows "BOARDING SOON" and a 20-second countdown. The platform is blank.
- At a seeded moment between 14 and 8 seconds remaining, the board flips: platform number, a chime, and every NPC in the concourse starts moving at once. "PLATFORM 12. RUN."
- The platform is one of four doors across the top of the screen. The correct door glows; the other three are wrong trains (wrong direction, "NOT IN SERVICE," and one that is just Greg in a trench coat holding a sign).
- Reaching the correct door before the countdown ends wins the round. The earlier I arrive, the better the score: doors-close photo finish pays the most.
- If the countdown ends first, the doors close in my face. "NEXT TRAIN: 47 MINUTES." The delay lands on the receipt.

## US2 · The concourse is an obstacle course · P1

I want the crowd to be the level, not decoration.

| Obstacle | Behaviour | Line |
| --- | --- | --- |
| Suitcase dragger | Walks slowly, suitcase trails one square behind and swings on turns | The suitcase has its own itinerary. |
| Stair stopper | Stops dead at the top of the stairs to check their phone | They have seen the platform. They will not move. |
| Coffee carrier | Carries a tray of four; bumping them spills, costs points and dignity | Four coffees. Zero awareness. |
| Counterflow commuter | Walks straight at me, does not yield, eye contact the whole way | A game of chicken. They are winning. |
| Tour group | A slow blob of six moving as one organism | The group moves at the speed of its most confused member. |
| Busker | Stationary, radius of appreciative onlookers blocks a lane | Lovely. In the way. |
| Greg | Stands perfectly still in the middle of everything, holding a sign: "PLATFORM ?" | Greg is also lost. |

- Movement is four-direction on a grid, same input family as TTC Sardines. Bumping an obstacle costs a beat, not health; the countdown is the health bar.
- Every dealt concourse is solvable: a clear path exists at realistic input speed, proven by the same solver approach as spec 006.
- Crowd density scales with the countdown: a later platform reveal means a denser, faster crowd.

## US3 · Presto, stairs, and the last ten metres · P2

- **Presto tap.** Roughly one round in three, a fare gate sits between me and the platform. Tap as the card crosses the reader. Failures reuse spec 006's: insufficient funds, double-tap charged twice, red beep for no reason. "THE READER HAS SPOKEN."
- **The stairs.** The final stretch is a staircase. Alternating Left/Right climbs fast; mashing one side trips me once. The stair stopper spawns here.
- **Door philosopher, returning.** Roughly one round in five, he is standing in the train doorway again. Squeeze past him for the win; he does not move. "HE LIVES HERE NOW."
- **Seat bonus.** Arriving with five or more seconds to spare wins a window seat: +100, "WINDOW SEAT. QUIET ZONE. BLISS."

## US4 · Where it fits · P1

- Union Sprint joins TTC Sardines as the Transit Hell pair. It enters Random Day immediately once built; Daily Commute slot is Christine's call (candidate: rotate with Sardines by date, or replace a driving-adjacent round on transit days).
- Receipt lines: platform, seconds to spare or minutes of delay, spills, fare charged, "NEXT TRAIN" penalty when missed.
- Themes from spec 005 carry through: Night Shift concourse lighting, Lake Effect slush tracked in by everyone's boots.

## Acceptance checks

- [ ] Platform reveal timing is seeded by the code; same code, same reveal, same platform, same crowd.
- [ ] Solver proves every dealt concourse solvable across 1,000 codes at realistic input speed, including the latest reveal and densest crowd.
- [ ] Wrong doors are always readable before entry; entering one costs time, never an instant fail.
- [ ] Countdown tie at the door counts as a win. Pause freezes countdown and crowd.
- [ ] Receipt matches the round: platform, margin, spills, fare, delay.
- [ ] Playtest 15/20/25-second countdowns; keep the shortest that feels like panic, not punishment.

## Decisions for review

1. Daily Commute slot: rotate with TTC Sardines, add a sixth round on transit days, or Random Day only?
2. Grid movement (Sardines-style) or free movement with a sprint button?
3. Does missing the train end the commute day, or just add the 47-minute delay?
