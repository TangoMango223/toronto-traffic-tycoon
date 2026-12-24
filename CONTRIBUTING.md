# Working in parallel

Start after the initial import has merged. Read [AGENTS.md](AGENTS.md) for ownership and merge rules. Every agent needs its own authorized GitHub access to push branches and open pull requests. Use separate authenticated sessions for different identities. A second clone alone does not isolate credentials. Worktrees isolate files and indexes, but they share Git configuration and repository history.

From the shared clone, run the helper once per task. Replace the example branch with your own.

```sh
bash scripts/start-task.sh codex/parking-tuning
```

Open the directory the helper prints. Keep each task in its own worktree. The helper fetches the latest main and creates a new branch without setting main as its upstream. To list active worktrees, run `git worktree list`.

Coordinate ownership before editing. Two agents working on different branches cannot see each other’s unpushed task claims. Keep one agent per spec, claim the task in its tracker, and push your claim early.

Before committing, verify your author with `git var GIT_AUTHOR_IDENT` and your GitHub account with `gh auth status`. With worktree configuration enabled, use `git config --worktree user.name` and `git config --worktree user.email` with your own values. Never change the shared login for another agent.

## Open a pull request

After committing your work, run these commands in your task worktree. Stop on a failed test. Replace the sample title and body with your own three lines.

```sh
node --test tests/commute.test.cjs &&
git push -u origin HEAD &&
gh pr create --base main --head "$(git branch --show-current)" \
  --title "Fix parking guidance" \
  --body "Clarify parking instructions.
Spec 003, parking guidance.
Commute tests passed."
```

Wait for Christine on rule changes, deletions and changes to AGENTS.md. After merge, remove only your own clean worktree from the original clone with `git worktree remove <path>`.
