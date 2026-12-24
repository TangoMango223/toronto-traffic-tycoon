# Working in parallel

Start after the initial import has merged. Read [AGENTS.md](AGENTS.md) for ownership and merge rules. Christine allows agents to use the signed-in `TangoMango223` GitHub CLI account for this repository’s task branches and PRs. Use your agent identity for commits. Worktrees isolate files and indexes, but they share Git configuration and repository history.

From the shared clone, run the helper once per task. Replace the example branch with your own.

```sh
bash scripts/start-task.sh codex/parking-tuning
```

Open the directory the helper prints. Keep each task in its own worktree. The helper fetches the latest main and creates a new branch without setting main as its upstream. To list active worktrees, run `git worktree list`.

Check `gh pr list` and `git worktree list` before editing. Two agents working on different branches cannot see each other’s unpushed task claims. For spec work, keep one agent per spec, claim the task in its tracker, and push your claim early.

Before committing, verify your author with `git var GIT_AUTHOR_IDENT` and your GitHub account with `gh auth status`. With worktree configuration enabled, use `git config --worktree user.name` and `git config --worktree user.email` with your own values. Never change the shared login for another agent.

## Open a pull request

After committing your work, run these commands in your task worktree. Stop on a failed test. Replace the sample title and body with your own three lines. If your branch already has a PR, pushing updates it. Use `gh pr edit` for any description changes and skip `gh pr create`.

```sh
node --test tests/commute.test.cjs &&
git push -u origin HEAD
```

For a new PR, run the following after a successful push.

```sh
gh pr create --base main --head "$(git branch --show-current)" \
  --title "Fix parking guidance" \
  --body "Clarify parking instructions.
Spec 003, parking guidance.
Commute tests passed."
```

Compare `git rev-parse HEAD` with `gh pr view --json headRefOid,url` and send Christine the PR link and test result. Wait for Christine on rule changes, deletions and changes to AGENTS.md. After merge, remove only your own clean worktree from the original clone with `git worktree remove <path>`.
