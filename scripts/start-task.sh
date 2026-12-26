#!/bin/bash
# Run from the shared clone, using the GitHub access authorized in AGENTS.md.
set -euo pipefail
branch=${1:-}
if [[ $# -ne 1 || $branch != feature/* ]] || ! git check-ref-format --branch "$branch" >/dev/null 2>&1; then
  echo 'Usage: bash scripts/start-task.sh feature/topic' >&2
  exit 2
fi
root=$(git rev-parse --show-toplevel)
cd "$root"
target="$(dirname "$root")/$(basename "$root")-worktrees/$branch"
git fetch origin refs/heads/develop:refs/remotes/origin/develop
if git ls-remote --exit-code --heads origin "refs/heads/$branch" >/dev/null; then
  echo "Branch already on origin: $branch" >&2
  exit 1
else
  result=$?
  [[ $result == 2 ]] || exit "$result"
fi
git worktree add --no-track -b "$branch" "$target" origin/develop
git config --local "branch.$branch.gh-merge-base" develop
printf 'Work in %s\nRead AGENTS.md and claim any spec task before editing. Target develop for your PR.\n' "$target"
