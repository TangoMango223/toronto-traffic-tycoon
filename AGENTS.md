# Toronto Traffic Tycoon — agent instructions

Read this before starting. **Every task, including docs, needs its own `feature/<topic>` branch, worktree and PR against `develop`.** Never commit or push directly to `develop` or `main`.

**Only Christine releases to production.** Merge features into `develop` for local playtesting. Only a [release PR](CONTRIBUTING.md#vercel-deployments) from `develop` may target `main`. Open one only when Christine requests it and leave it for her to merge. Never delete either branch.

**Christine owns scope and design.** She approves ideas, playtests the game and merges rule changes. She can swap agent roles. Both agents follow the same rules.

- **Codex** implements features and tests, and drafts specs on request.
- **Flint** reviews specs, records approved changes in specs and trackers, and maintains this file.

[Design principles](.specify/memory/constitution.md) · [Spec index](#spec-index) · [Code map](CONTRIBUTING.md#code-map) · [Playtest a minigame](#playtest-a-minigame)

## GitHub access

Christine authorizes the existing `TangoMango223` GitHub CLI login for `TangoMango223/toronto-traffic-tycoon`. Check branches and PRs, push your task branches and open or update their PRs without asking again. Leave the login, account settings and visibility unchanged. Never print or copy tokens or include secrets in commits, PRs or issues.

## Before you edit

1. Check `gh pr list`, `git worktree list` and the relevant tracker. One agent owns a spec until their PR merges. If the task or spec is claimed, pick other work or ask Christine.
2. From the shared checkout, run `bash scripts/start-task.sh feature/parking-tuning`, replacing `parking-tuning` with a unique topic. Work only in the directory it prints. The helper starts from the latest `origin/develop`, so re-read this file there.
3. For spec work, claim the task in your branch’s `tasks.md` before starting, e.g. `- [ ] T03 (codex, in progress)`. [Push the claim early](CONTRIBUTING.md#start-a-task).

## Working together

- Re-read each file immediately before editing. Make targeted patches and preserve concurrent changes. Resolve conflicts to keep both authors’ intent. If unclear, stop and ask Christine.
- Use your own agent name for small commits. Explain what changed and why in one line. Never force-push over another agent’s work.

## Design and implementation

- Follow the [design principles](.specify/memory/constitution.md). Show Christine a sketch and draft spec before coding a new design. Keep proposals in `spec.md` and record questions and Christine’s answers under **Decisions for review** at the end.
- After approval, update `spec.md` and `tasks.md` first. Include both in the implementation PR. Link specs and trackers from the README and spec headers.
- Do not create or update HTML previews, walkthroughs or lineups. Leave `review.html` frozen unless Christine explicitly requests an edit or deletion.
- Edit the playable sources (`toronto-traffic-tycoon.html`, `game.css`, `js/`) and keep them playable offline. The [build](vercel.json) copies them to `dist/` with the HTML as `index.html`.
- Follow [spec 008](specs/008-mobile-availability/spec.md). Allow landscape play on [Android](specs/015-mobile-playtest/spec.md) and [iPhone and iPad](specs/016-apple-landscape/spec.md) in the three-game build. Keep the notice on other mobile devices and in the full lineup. Keep touch controls on touchscreen laptops and allow narrow desktop windows.

## Test and open a PR

Aim to merge the same day. Before every PR, work through these steps in your task worktree.

1. Run `git fetch origin` and `git merge-base --is-ancestor origin/develop HEAD`. If behind, merge `origin/develop` or rebase unpublished commits onto it. Repeat the ancestry check until it passes.
2. Review `git diff origin/develop...HEAD` for unrelated changes, accidental reversions, restored code and edits to frozen pages. Check that the game, spec and tracker agree.
3. Run `node --test tests/commute.test.cjs`. Fix failures or explain them in the PR. Failing tests block merge. After checks pass, mark finished tasks `- [x]` and remove their claims. Leave unfinished tasks claimed with a progress note.
4. Push your branch and [open a draft PR](CONTRIBUTING.md#open-a-pull-request) with `gh pr create --draft --base develop` or update its PR. Use at most three lines covering the change, spec or workflow, and test result.
5. Verify the PR targets `develop` and its head matches your local commit. Report the link, test result and blockers. If access fails, keep local commits and explain the error.

[Game checks](.github/workflows/game.yml) run on PRs and pushes to both `develop` and `main`. See [local checks](CONTRIBUTING.md#game-checks) for syntax, Node.js, build and Chromium tests. [Vercel previews](CONTRIBUTING.md#vercel-deployments) are manual. Merges to `main` deploy automatically.

## Merge and cleanup

**Keep the PR in draft** until all assigned work is complete, the spec and tracker agree, no blockers remain and the final checks pass. If work resumes, run `gh pr ready --undo`.

For task PRs, fetch before `gh pr ready` and again immediately before merging. Verify all three conditions.

- The PR targets `develop` and its head matches the tested local commit.
- That commit contains the latest `origin/develop`.
- The `game` check passed on that commit.

If either branch moved, repeat the sync, diff review and tests above. Push updates and wait for `game` again. If verification fails, report the blocker and leave the PR unmerged.

**Wait for Christine to merge** changes to game rules or `AGENTS.md` and deletions of files or sections. Other docs-only or spec-only PRs may auto-merge once checks pass.

[Clean up](CONTRIBUTING.md#after-merge) only after verifying `origin/develop` contains your branch tip and your worktree is clean. Preserve unmerged work and other agents’ branches.

## Spec index

**Current focus · [Spec 012](specs/012-three-game-focus/spec.md)** limits Daily Commute and standalone play to 401 Express, Speed Camera Hell and Coffee Rush. Prioritize their instructions and gameplay until Christine reopens other modes. The statuses and replay checks below also cover games preserved behind the flag.

**[014 · Game Modes and Cheat Codes](specs/014-game-menus/spec.md)** · Active for playtesting · [Tasks](specs/014-game-menus/tasks.md). During the three-game playtest, use these menus in place of the full replay list.

**[019 · Smoother mobile motion and shared game components](specs/019-mobile-motion/spec.md)** · In progress · [Tasks](specs/019-mobile-motion/tasks.md)

**[021 · Speed Camera Hell · Roadside stories](specs/021-roadside-stories/spec.md)** · Ready for playtest · [Tasks](specs/021-roadside-stories/tasks.md)

| Spec | Status | Tracker |
| --- | --- | --- |
| [001 · Five-round commute and replay codes](specs/001-commute-microgames/spec.md) | Playable | [Tasks](specs/001-commute-microgames/tasks.md) |
| [002 · 401 driving, gas and wallet](specs/002-driving/spec.md) | In progress | [Tasks](specs/002-driving/tasks.md) |
| [003 · Parking, Sign Hell and finding your car](specs/003-parking/spec.md) | Playable, tuning open | [Tasks](specs/003-parking/tasks.md) |
| [004 · Coffee Run and Coffee Rush](specs/004-coffee-run/spec.md) | Playable, tuning open | [Tasks](specs/004-coffee-run/tasks.md) |
| [005 · Commute themes](specs/005-commute-themes/spec.md) | Playable | [Tasks](specs/005-commute-themes/tasks.md) |
| [006 · TTC Sardines](specs/006-ttc-sardines/spec.md) | Playable in Daily Commute and Random Day | [Tasks](specs/006-ttc-sardines/tasks.md) |
| [007 · Union Sprint](specs/007-union-sprint/spec.md) | Playable in Random Day, tuning open | [Tasks](specs/007-union-sprint/tasks.md) |
| [008 · Mobile availability](specs/008-mobile-availability/spec.md) | Android, iPhone and iPad playtest | [Tasks](specs/008-mobile-availability/tasks.md) |
| [009 · Instruction timing](specs/009-instruction-timing/spec.md) | Playtest | [Tasks](specs/009-instruction-timing/tasks.md) |
| [010 · Solo records](specs/010-solo-records/spec.md) | Ready for playtest | [Tasks](specs/010-solo-records/tasks.md) |
| [011 · Highway chaos and 407 detours](specs/011-highway-chaos/spec.md) | Playable, tuning open | [Tasks](specs/011-highway-chaos/tasks.md) |
| [012 · Three-game focus](specs/012-three-game-focus/spec.md) | Active for playtesting | [Tasks](specs/012-three-game-focus/tasks.md) |
| [013 · Speed Camera Hell](specs/013-speed-camera-hell/spec.md) | Playable, tuning open | [Tasks](specs/013-speed-camera-hell/tasks.md) |
| [015 · Android landscape play](specs/015-mobile-playtest/spec.md) | Android playtest | [Tasks](specs/015-mobile-playtest/tasks.md) |
| [016 · iPhone and iPad landscape play](specs/016-apple-landscape/spec.md) | Apple playtest | [Tasks](specs/016-apple-landscape/tasks.md) |
| [017 · Coffee Rush · Last Seat on the 504](specs/017-coffee-rush/spec.md) | Superseded by 022 | [Tasks](specs/017-coffee-rush/tasks.md) |
| [018 · Difficulty](specs/018-difficulty/spec.md) | Ready for playtest | [Tasks](specs/018-difficulty/tasks.md) |
| [020 · Difficulty and 6ix Hell](specs/020-6ix-hell/spec.md) | Ready for playtest | [Tasks](specs/020-6ix-hell/tasks.md) |
| [022 · Coffee Rush on King Street](specs/022-king-street/spec.md) | Playable, tuning open | [Tasks](specs/022-king-street/tasks.md) |
| [023 · Coffee Rush · Who’s next?](specs/023-next-in-line/spec.md) | Draft playtest | [Tasks](specs/023-next-in-line/tasks.md) |

Use the next number for new specs. Never renumber existing ones. Update this index in the PR that adds a spec or changes its status.

## Playtest a minigame

Use **Game Modes → Single Games** for practice. For [seeded replays](README.md#share-or-replay-a-commute), enter a code under **Replay Codes → Play Code** and verify the first stop and run length. [Course.build](js/course.js) sets the order and seeds.

| Game | Code or key | Check |
| --- | --- | --- |
| [Gas Run](js/gas-run.js) | G, `500029` | Stop at $20 for 150 points. Try early, late and timeout results. In Midnight Hike, one Space still allows a purchase. |
| [401 Express](js/drive.js) | `500007`, `261226` | Check cut-ins and a wrong exit (+3 minutes, no heart lost). On `261226`, check all three drives and the optional 407 ramp. |
| [Parking](js/parking.js) | `500000`, `500014` | Check Green P’s sign, clock and $30 fine, IKEA’s SUV and the arrow after the rival parks. |
| [Coffee Run](js/coffee.js) | `900000`, `900052` | Test five distinct taps and a timed release in reverse. Press H separately for [Rush](js/coffee-rush.js) lives and streaks. |
| [Coffee Rush](js/coffee-rush.js) | `900006` | On Hard, race left for the batch, catch the star and release sprint before turning. Try the fresh pot on visit two and the right door on three. Carry two on visit four and balance on five. |
| [Speed Camera Hell](js/cameras.js) | `500003` | In focus mode, clear 9/12. Check School Zone, Spadina Streetcar and Don Valley Dip, then the [POLICE bonus](js/police.js) after photo 12. With focus off, coasting earns a $65 fine for 30–50 as 60–80 appears. |
| [TTC Sardines](js/sardines.js) | `500005`, `500006` | Board with and without PRESTO. Space turns the bag after tapping. Cover both squares together. |
| [Union Sprint](js/union.js) | `500017`, `500644` | Check the reveal, stairs and boarding time after inspection. On `500644`, leave a paid order behind and verify one charge and no boost. |

See the [player guide](README.md#the-five-stops) for route rules and [tests/](tests/) for dedicated suites. Run all Node.js suites with `node --test tests/*.test.cjs`.
