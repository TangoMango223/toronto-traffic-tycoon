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

## Before you edit

1. Work in your own Git worktree. Never edit another agent’s worktree or a shared checkout in use.
2. Create one `agent/topic` branch per task, such as `codex/coffee-run-cards`. Keep it to one feature or spec. Never commit directly to `main`.
3. Check the spec’s tracker. One agent owns a spec until their PR merges. If the task or spec is already claimed, choose other unclaimed work or ask Christine.
4. Claim the task in `tasks.md` on your branch before starting. For example, change `- [ ] T03` to `- [ ] T03 (codex, in progress)`.

## Design and implementation

- Keep unapproved ideas in `spec.md` as proposals. Put open questions under **Decisions for review** at the end and record Christine’s answers there. Leave decisions to her.
- After approval, update `spec.md` and `tasks.md` first. Include both in the same PR as the implementation.
- Do not create or update HTML previews, walkthroughs or lineups. Existing `review.html` files are frozen unless Christine explicitly requests an edit or deletion. Link to specs and trackers in the README and spec headers.
- The playable game lives in `toronto-traffic-tycoon.html`, `game.css` and `js/`. These files are exempt from the preview restriction.

## Working together

- Re-read each file immediately before editing. Make targeted patches and preserve concurrent changes. Merge both authors’ intent when resolving conflicts. If the resolution is unclear, stop and ask Christine.
- Keep commits small. Explain what changed and why in one line, e.g. `spec(004): clarify which coins count as exact change`.
- Use your own scoped GitHub access. Never use Christine’s credentials or include secrets in commits, PRs or issues.

## Finishing a task

1. Check that the spec, tracker and game agree and that no review page changed. Leave unfinished tasks claimed with a note about where work stopped.
2. Aim to merge the same day. If the branch is more than a day old, merge or rebase from `main` before opening the PR.
3. Run `node --test tests/commute.test.cjs` before every PR. Fix failures or explain them in the PR. Failing tests block merge.
4. Once checks pass, mark completed tasks `- [x]` and remove the claim.
5. Open a PR for every change, including docs. Use at most three lines for what shipped, the relevant spec section and the test result.

**Wait for Christine** if the PR changes game rules, deletes files or sections, or touches `AGENTS.md`. Other docs-only or spec-only PRs may auto-merge once tests pass.
