# 010 · Solo records

[Tracker](tasks.md) · [Commute spec](../001-commute-microgames/spec.md) · [Game](../../toronto-traffic-tycoon.html)

Christine requested personal records for solo play that survive a return visit. Keep them in this browser, offline and without a sign-in. Leave scoring, payouts and existing saves unchanged.

## Proposed behaviour for playtest

- At the finish, save the final score after recall, bonuses, wallet adjustments and the zero floor. Set a personal best on the first finish or a strictly higher score. Keep separate all-time bests for Daily Commute and Random Day.
- Count each completed five-stop commute once, including retries and entered codes. Exclude abandoned runs, 401 practice, Coffee Run and Coffee Rush. Coffee Rush keeps its own streak record.
- Open Records on the title screen to see both bests, lifetime commutes, points and stops passed, and the ten most recent finishes with mode, code, passes and score. Keep bests and totals when old results roll off.
- Earn one achievement for playing both modes, one for passing all five stops together and one for finishing ten commutes. These carry no rewards.
- Use a separate versioned local save. Start fresh on unreadable data. Keep playing with in-memory records and a visible warning if browser storage is blocked or full. Clearing site data clears the records.

## Decisions for review

- Christine to playtest the ten-result limit, replay counting and achievement targets before merge.
