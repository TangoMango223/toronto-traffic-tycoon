# 009 · Instruction timing

**Playtest** · [Tasks](tasks.md) · [Play on desktop](../../toronto-traffic-tycoon.html) · [Commute](../001-commute-microgames/spec.md) · [Coffee Rush](../004-coffee-run/spec.md)

Give players time to read the first action without making experienced players wait. The instruction clock is separate from the challenge clock.

- **Settings → Instruction time** on the title and pause screens offers 2, 5, 10, 15 or 30 seconds and **Wait for me**. Save the choice on this device. If storage is blocked, keep it for the session.
- Closing Settings puts keyboard focus on **Daily Commute** or **Resume** so Enter continues from that screen.
- Start with a skippable 10 seconds. Show the countdown next to **Start now**. Enter or a click or tap starts play immediately. **Wait for me** requires the same confirmation with no countdown.
- Pause freezes the countdown. Changing the setting while paused on instructions gives that screen the newly selected time. Changing it during a challenge leaves the current round alone.
- Apply this to every stop, including practice and replay. In Coffee Rush only the first visit has instructions. Subsequent visits jump to the live cue. Keep observation phases, active timers, scores, costs and results unchanged. Reading time never affects ETA or replay codes.

During Coffee Run and Rush, show touch buttons when their input counts. Keep continuous holds available during instructions. Reveal tap and choice buttons when play starts, or after the shuffle for Cup Swap and Heist. Keep the early-grab penalty and active controls for Last Donut.

## Timing checks

This replaces the fixed two-second introductions in 001 and the 1.15-second inter-visit introductions in 004. Keep the under-90-second idle check for the 2-second option. Allow five times the extra reading time on timed runs. Manual mode can wait indefinitely.

In a 60 Hz simulation without player input on codes 261224, 500017, 500227 and 500644, the previous runs took 84–90 seconds. Waiting ten seconds at every stop took 124–129 seconds. Test both the countdown and immediate starts.

## Decisions for review

Christine requested an optional confirmation, longer reading times and no repeat instruction screens in Coffee Rush. She left the pace to playtesting. Try the ten-second maximum with instant start and compare the two-second option on a replay.
