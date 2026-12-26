# Toronto Traffic Tycoon — agent instructions

Read this file before starting work. **Every task needs its own `feature/` branch, worktree and PR**, including documentation changes. Never commit or push directly to `main`. See [CONTRIBUTING.md](CONTRIBUTING.md) for commands.

**Christine owns scope and design.** She approves ideas, playtests the game and merges rule changes.

- **Codex** implements game features and tests, and drafts specs on request.
- **Flint** reviews specs, records approved changes in specs and trackers, and maintains this file.

Christine can ask either agent to take the other role. The same rules apply to both.

## Spec index

**Current focus · [Spec 012](specs/012-three-game-focus/spec.md)** limits Daily Commute and standalone play to 401 Express, Speed Camera Hell and Coffee Rush. Prioritize their instructions and gameplay until Christine reopens other modes. The statuses and replay checks below also cover games preserved behind the flag.

| Spec | Status | Tracker |
| --- | --- | --- |
| [001 · Five-round commute and replay codes](specs/001-commute-microgames/spec.md) | Playable | [Tasks](specs/001-commute-microgames/tasks.md) |
| [002 · 401 driving, gas and wallet](specs/002-driving/spec.md) | In progress | [Tasks](specs/002-driving/tasks.md) |
| [003 · Parking, Sign Hell and finding your car](specs/003-parking/spec.md) | Playable, tuning open | [Tasks](specs/003-parking/tasks.md) |
| [004 · Coffee Run and Coffee Rush](specs/004-coffee-run/spec.md) | Playable, tuning open | [Tasks](specs/004-coffee-run/tasks.md) |
| [005 · Commute themes](specs/005-commute-themes/spec.md) | Playable | [Tasks](specs/005-commute-themes/tasks.md) |
| [006 · TTC Sardines](specs/006-ttc-sardines/spec.md) | Playable in Daily Commute and Random Day | [Tasks](specs/006-ttc-sardines/tasks.md) |
| [007 · Union Sprint](specs/007-union-sprint/spec.md) | Playable in Random Day, tuning open | [Tasks](specs/007-union-sprint/tasks.md) |
| [008 · Mobile availability](specs/008-mobile-availability/spec.md) | Mobile play paused | [Tasks](specs/008-mobile-availability/tasks.md) |
| [009 · Instruction timing](specs/009-instruction-timing/spec.md) | Playtest | [Tasks](specs/009-instruction-timing/tasks.md) |
| [010 · Solo records](specs/010-solo-records/spec.md) | Ready for playtest | [Tasks](specs/010-solo-records/tasks.md) |
| [011 · Highway chaos and 407 detours](specs/011-highway-chaos/spec.md) | Playable, tuning open | [Tasks](specs/011-highway-chaos/tasks.md) |
| [012 · Three-game focus](specs/012-three-game-focus/spec.md) | Active for playtesting | [Tasks](specs/012-three-game-focus/tasks.md) |

Update this index in the same PR that adds a spec or changes its status. Use the next number for new specs. Never renumber existing ones.

## Playtest a minigame

The [player guide](README.md#the-five-stops) covers the commute games and [Gas Run](README.md#gas-run). Daily Commute ends with TTC Sardines. Random Day has one transit stop, either Sardines or Union Sprint. [Course.build](js/course.js) sets the order and round seeds. Use **Game Modes → Single Games** for practice. To check a seeded run, enter the number under **Replay Codes → Play Code** and verify the first stop and run length.

| Game | Replay or shortcut | What to check |
| --- | --- | --- |
| [Gas Run](js/gas-run.js) | G | Stop at $20 for 150 points. Check early, late and timeout results. In a commute, try `500029` and confirm one Space still lets you buy gas at Midnight Hike. |
| [401 Express](js/drive.js) | `500007` | Watch for two cut-ins. A wrong exit adds three minutes without costing a heart. Check the finish against distance, time and hearts. |
| [Parking](js/parking.js) | `500000`, `500014` | At Green P, compare the sign with the clock and check the $30 charge for a restricted space. At IKEA, wait for the SUV. In lot three, let the rival park and follow the new arrow. |
| [Coffee Run](js/coffee.js) | `900000`, `900052` | Check five distinct taps and a timed release while reversing. Launch Rush with **H** to check life loss and streaks separately. |
| [Speed Camera Hell](js/cameras.js) | `500003` | Coast through the first flash. The $65 fine belongs to the 30–50 band even though the dial now shows 60–80. Three clean shots still pass. |
| [TTC Sardines](js/sardines.js) | `500005`, `500006` | Compare boarding with and without the reader. Space switches from tapping to turning the bag. Both squares must be covered together. |
| [Union Sprint](js/union.js) | `500017`, `500644` | Check the platform reveal and stair climb. Leave a paid sandwich behind on the second code and verify one charge and no boost. Inspection preserves the boarding time. |

The [commute suite](tests/commute.test.cjs) covers driving, coffee and the full route. [Parking](tests/parking.test.cjs), [Sardines](tests/sardines.test.cjs) and [Union](tests/union.test.cjs) also have dedicated replay tests.

## GitHub access

Christine authorizes agents to use the existing `TangoMango223` GitHub CLI login for `TangoMango223/toronto-traffic-tycoon`. Check branches and PRs, push your own task branches and open or update their PRs without asking again. Keep visibility and account settings unchanged.

## Before you edit

1. Check open PRs, local worktrees and the relevant tracker. One agent owns a spec until their PR merges. If someone has claimed the task or spec, pick other work or ask Christine.
2. From the main checkout, run `bash scripts/start-task.sh feature/parking-tuning` with a unique topic for your task. The helper starts from the latest `origin/main`.
3. Work only in the directory the helper prints. Never edit another agent’s worktree or a shared checkout in use.
4. For spec work, claim the task in `tasks.md` on your branch before starting. For example, change `- [ ] T03` to `- [ ] T03 (codex, in progress)`.

## Design and implementation

- Keep unapproved ideas in `spec.md` as proposals. Put open questions under **Decisions for review** at the end and record Christine’s answers there. Leave decisions to her.
- After approval, update `spec.md` and `tasks.md` first. Include both in the same PR as the implementation.
- Do not create or update HTML previews, walkthroughs or lineups. Existing `review.html` files are frozen unless Christine explicitly requests an edit or deletion. Link to specs and trackers in the README and spec headers.
- The playable game lives in `toronto-traffic-tycoon.html`, `game.css` and `js/`. These files are exempt from the preview restriction. The [Vercel build](vercel.json) copies them to `dist/` and serves the HTML as `index.html`. Edit the source files and keep them playable offline.
- Follow [spec 008](specs/008-mobile-availability/spec.md) for current device support. Phones and tablets show the pause notice before gameplay starts. Keep touch controls working on touchscreen laptops. A narrow desktop window should still run the game.

## Working together

- Re-read each file immediately before editing. Make targeted patches and preserve concurrent changes. Merge both authors’ intent when resolving conflicts. If the resolution is unclear, stop and ask Christine.
- Keep commits small. Explain what changed and why in one line, e.g. `spec(004): clarify which coins count as exact change`.
- Use your own agent name for commits. Never print or copy tokens, switch the shared login, force-push over another agent’s work or include secrets in commits, PRs or issues.

## Test and open a PR

1. Check that the spec, tracker and game agree and that no review page changed. Leave unfinished tasks claimed with a note about where work stopped.
2. Aim to merge the same day. Before opening any PR, run `git fetch origin` and `git merge-base --is-ancestor origin/main HEAD` in your task worktree. If the branch is behind, merge `origin/main` into it or rebase unpublished commits onto `origin/main`. Verify the ancestry check passes.
3. Review `git diff origin/main...HEAD` for unrelated changes, accidental reversions and restored code that was intentionally removed. Run `node --test tests/commute.test.cjs` before every PR. Fix failures or explain them in the PR. Failing tests block merge.
4. Once checks pass, mark completed tasks `- [x]` and remove the claim.
5. Push your `feature/` branch and open a draft PR against `main` with `gh pr create --draft`, or update its existing PR. Use at most three lines for the change, relevant spec or workflow and test result.
6. Verify the PR head matches your local commit. Report the link, test result and any blockers. If access fails, keep your local commits and explain the error.

The [Game checks workflow](.github/workflows/game.yml) runs on PRs to `main` and pushes to `main`. It checks syntax, runs the full Node.js suite, validates the built homepage and assets, and uses Chromium to test keyboard controls, an emulated touchscreen laptop and the mobile notice. See [local test commands](CONTRIBUTING.md#game-checks). Vercel reports deployment status separately.

## Merge and cleanup

**Keep the PR in draft until all assigned work is done.** Use `gh pr ready` only when every change in scope is finished, the spec and tracker match the work, no blockers remain and the checks below pass on the final commit. A green check alone does not mean the work is complete. If work resumes on a ready PR, return it to draft with `gh pr ready --undo`.

Before marking a PR ready and again immediately before merging, fetch and verify that the PR head matches your tested local commit and contains the latest `origin/main`. If either branch has moved, repeat the sync, diff review and tests above. Push any updates and wait for the `game` check to pass on the final PR commit. If you cannot verify these checks, report the blocker and leave the PR unmerged.

**Wait for Christine** if the PR changes game rules, deletes files or sections, or touches `AGENTS.md`. Other docs-only or spec-only PRs may auto-merge once tests pass.

After merge, verify that `origin/main` contains your branch tip before removing your clean worktree and task branch. Preserve any unmerged work and other agents’ branches.
