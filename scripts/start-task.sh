#!/bin/bash
# Run from the shared clone, using the GitHub access authorized in AGENTS.md.
set -euo pipefail
branch=${1:-}
if [[ ! $branch =~ ^[a-zA-Z0-9_-]+/[a-zA-Z0-9_-]+$ ]]; then
  echo 'Usage: bash scripts/start-task.sh agent/topic' >&2
  exit 2
fi
root=$(git rev-parse --show-toplevel)
cd "$root"
target="$(dirname "$root")/$(basename "$root")-worktrees/$branch"
git fetch origin refs/heads/main:refs/remotes/origin/main
git cat-file -e origin/main:AGENTS.md || {
  echo 'Wait for the project import PR to merge into main.' >&2
  exit 1
}
if git ls-remote --exit-code --heads origin "refs/heads/$branch" >/dev/null; then
  echo "Branch already on origin: $branch" >&2
  exit 1
else
  result=$?
  [[ $result == 2 ]] || exit "$result"
fi
git worktree add --no-track -b "$branch" "$target" origin/main
printf 'Work in %s\nRead AGENTS.md and claim the task before editing.\n' "$target"
