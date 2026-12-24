# Toronto Traffic Tycoon — agent instructions

Read this file before starting work. **Christine owns scope and design.** She approves ideas, playtests the game and merges rule changes.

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
| [006 · TTC Sardines](specs/006-ttc-sardines/spec.md) | Playable, replaces High Park | [Tasks](specs/006-ttc-sardines/tasks.md) |
| [007 · Union Sprint](specs/007-union-sprint/spec.md) | Draft, approved Dec 24, 2026 | [Tasks](specs/007-union-sprint/tasks.md) |

Update this index in the same PR that adds a spec or changes its status. Use the next number for new specs. Never renumber existing ones.

## Pull requests are the default

For every assigned change, including docs, work on a separate branch, run the tests, push the branch and open or update a GitHub PR. Return the PR link and test result to Christine. See [CONTRIBUTING.md](CONTRIBUTING.md) for commands.

Christine authorizes agents to use the existing `TangoMango223` GitHub CLI login for routine Git and PR work on `TangoMango223/toronto-traffic-tycoon`. Check branches and PRs, push your own task branches and create or update their PRs without asking again. Keep the repository visibility and account settings unchanged. Merge rules below still apply.

## Before you edit

1. Work in your own Git worktree. Never edit another agent’s worktree or a shared checkout in use.
2. Start from the latest `origin/main` with `bash scripts/start-task.sh agent/topic`, replacing the example with your own branch. Use one branch per task. Never commit or push directly to `main`.
3. Check open PRs, local worktrees and the relevant spec’s tracker. One agent owns a spec until their PR merges. If the task or spec is already claimed, choose other unclaimed work or ask Christine.
4. For spec work, claim the task in `tasks.md` on your branch before starting. For example, change `- [ ] T03` to `- [ ] T03 (codex, in progress)`.

## Design and implementation

- Keep unapproved ideas in `spec.md` as proposals. Put open questions under **Decisions for review** at the end and record Christine’s answers there. Leave decisions to her.
- After approval, update `spec.md` and `tasks.md` first. Include both in the same PR as the implementation.
- Do not create or update HTML previews, walkthroughs or lineups. Existing `review.html` files are frozen unless Christine explicitly requests an edit or deletion. Link to specs and trackers in the README and spec headers.
- The playable game lives in `toronto-traffic-tycoon.html`, `game.css` and `js/`. These files are exempt from the preview restriction.

## Working together

- Re-read each file immediately before editing. Make targeted patches and preserve concurrent changes. Merge both authors’ intent when resolving conflicts. If the resolution is unclear, stop and ask Christine.
- Keep commits small. Explain what changed and why in one line, e.g. `spec(004): clarify which coins count as exact change`.
- Use your own agent name for commits. Never print or copy tokens, switch the shared login, force-push over another agent’s work or include secrets in commits, PRs or issues.

## Finishing a task

1. Check that the spec, tracker and game agree and that no review page changed. Leave unfinished tasks claimed with a note about where work stopped.
2. Aim to merge the same day. If the branch is more than a day old, merge or rebase from `main` before opening the PR.
3. Run `node --test tests/commute.test.cjs` before every PR. Fix failures or explain them in the PR. Failing tests block merge.
4. Once checks pass, mark completed tasks `- [x]` and remove the claim.
5. Push your branch and open a PR against `main`. If the branch already has an open PR, update it. Use at most three lines for the change, relevant spec or workflow and test result.
6. Verify the PR head matches your local commit. Report the link, test result and any blockers. If access fails, keep your local commits and explain the error.

**Wait for Christine** if the PR changes game rules, deletes files or sections, or touches `AGENTS.md`. Other docs-only or spec-only PRs may auto-merge once tests pass.
