# Toronto Traffic Tycoon — agent instructions

Read this file before starting work. **Every task needs its own `feature/` branch, worktree and PR**, including documentation changes. Never commit or push directly to `main`. See [CONTRIBUTING.md](CONTRIBUTING.md) for commands.

**Christine owns scope and design.** She approves ideas, playtests the game and merges rule changes.

- **Codex** implements game features and tests, and drafts specs on request.
- **Flint** reviews specs, records approved changes in specs and trackers, and maintains this file.

Christine can ask either agent to take the other role. The same rules apply to both.

## Spec index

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

Update this index in the same PR that adds a spec or changes its status. Use the next number for new specs. Never renumber existing ones.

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
2. Aim to merge the same day. If the branch is more than a day old, merge or rebase from `main` before opening the PR.
3. Run `node --test tests/commute.test.cjs` before every PR. Fix failures or explain them in the PR. Failing tests block merge.
4. Once checks pass, mark completed tasks `- [x]` and remove the claim.
5. Push your `feature/` branch and open a PR against `main`, or update its existing PR. Use at most three lines for the change, relevant spec or workflow and test result.
6. Verify the PR head matches your local commit. Report the link, test result and any blockers. If access fails, keep your local commits and explain the error.

The [Game checks workflow](.github/workflows/game.yml) runs on PRs to `main` and pushes to `main`. It checks syntax, runs the full Node.js suite, validates the built homepage and assets, and uses Chromium to test keyboard controls, an emulated touchscreen laptop and the mobile notice. See [local test commands](CONTRIBUTING.md#game-checks). Vercel reports deployment status separately.

## Merge and cleanup

**Wait for Christine** if the PR changes game rules, deletes files or sections, or touches `AGENTS.md`. Other docs-only or spec-only PRs may auto-merge once tests pass.

After merge, verify that `origin/main` contains your branch tip before removing your clean worktree and task branch. Preserve any unmerged work and other agents’ branches.
