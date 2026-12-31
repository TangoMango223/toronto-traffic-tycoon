# Contributing to Toronto Traffic Tycoon

Read [AGENTS.md](AGENTS.md) for design ownership, GitHub access and merge rules. Every task uses a separate worktree, a unique `feature/<topic>` branch and a pull request against `develop`. GitHub defaults to `develop`. Reserve `main` for [production releases](#vercel-deployments).

## Start a task

From the shared checkout, check for active work before creating a branch. Replace `parking-tuning` with your topic.

```sh
gh pr list
git worktree list
bash scripts/start-task.sh feature/parking-tuning
```

Open the directory the helper prints. It starts at the latest `origin/develop`. For spec work, claim the task in its tracker and push the claim early so other agents can see it. One agent owns a spec until their PR merges.

Worktrees share Git configuration. Check your commit identity with `git var GIT_AUTHOR_IDENT` and your GitHub session with `gh auth status`. If worktree configuration is enabled, use `git config --worktree user.name` and `git config --worktree user.email` with your own values. Leave the shared login unchanged.

## Open a pull request

If players will notice a change, include a [release note](#release-notes) in the same PR. Run the required checks in your task worktree. After committing your changes, use the following commands to test and push. If checks fail, fix them or explain the failure in the PR. Never merge a failing branch.

```sh
node --test tests/commute.test.cjs &&
git push -u origin HEAD
```

Pushing updates an existing PR. Use `gh pr edit` to revise its description. For a new PR, replace the example title and three-line body below.

```sh
gh pr create --draft --base develop --head "$(git branch --show-current)" \
  --title "Fix parking guidance" \
  --body "Clarify parking instructions.
Explain when to wait for the aisle to clear.
Commute tests passed."
```

Use `gh pr view --json baseRefName,headRefOid,url` to confirm the base is `develop` and the head matches `git rev-parse HEAD`. Send Christine the PR link and test result. Keep the PR in draft until the work is complete and the [readiness checks](AGENTS.md#merge-and-cleanup) pass. Wait for her to merge rule changes, deletions and edits to `AGENTS.md`.

## After merge

Run `git fetch origin --prune` and `git branch --merged origin/develop`. If your branch is missing or your worktree has uncommitted changes, keep both. Otherwise, from the shared checkout, remove your worktree with `git worktree remove <path>` and your branch with `git branch -d feature/<topic>`. If your branch is still on GitHub, verify its latest commit is merged before deleting it.

## Code map

[The playable HTML](toronto-traffic-tycoon.html) lists the scripts in load order. Add new scripts with `defer` before their first caller. The [build](scripts/build.cjs) and [Node test loader](tests/load-game.cjs) read that list. The build recreates `dist/` with the page, stylesheet and listed scripts. It publishes the [README banner](docs/images/banner.png) as `/banner.png` for link previews. The retired High Park game stays in `js/crossing.js` for a historical review page.

[Game assets](js/assets/) use plain JavaScript data so the game opens directly from disk. Keep screenshots for the README in [docs/images](docs/images/). When editing dialogue, keep each reply with its question and preserve the order of choices for seeded replays. To try the officer dialogue, play code `500003` through the twelfth flash.

| Asset | What to edit |
| --- | --- |
| [police-dialogue.js](js/assets/police-dialogue.js) | Officer introductions, glove box labels, questions, responses and verdicts |
| [drive-lines.js](js/assets/drive-lines.js) | Highway jokes, radio reports and landmarks |
| [cafe-chatter.js](js/assets/cafe-chatter.js) | Coffee Rush customer dialogue |
| [coffee-lines.js](js/assets/coffee-lines.js) | Coffee Run menu, prizes, prompts and punchlines |
| [lineup.js](js/assets/lineup.js) | Active game cards, keyboard shortcuts, gestures, cheat codes, help and first moves |
| [menu-art.js](js/assets/menu-art.js) | Title lettering and game icons |

`js/main.js` connects input, game state and rendering in the animation loop. [Difficulty](js/difficulty.js) converts real time to game seconds before each physics step. Use the supplied `dt` for movement and deadlines in new minigames. Applying another multiplier or reading wall time inside a game would put its challenges out of sync. For game-specific tuning, add a section to each level in `js/difficulty.js` and read it at setup with `Difficulty.rules(state)`, as in `Drive.init`. Keep the original values and random draws on Hard. Test repeatable courses and a winning path per level. See [spec 020](specs/020-6ix-hell/spec.md) for gameplay and [spec 018](specs/018-difficulty/spec.md) for record keys.

| File | What to edit |
| --- | --- |
| [js/lineup.js](js/lineup.js) | Validate game registrations and index their launch routes |
| [js/round.js](js/round.js) | Round interface, active clock and result calculation |
| `js/course.js`, `js/game.js` | Commute codes, round order, transitions and scoring |
| `js/input.js`, `js/interface.js`, `game.css` | Keyboard and touch input, menus, layout and results |
| `js/mobile.js`, `js/touch-art.js` | Mobile rotation, gestures, fullscreen and touch icons |
| `js/reports.js`, `js/records.js` | Garage, receipts, shared cards and personal records |
| `js/drive.js`, `js/highway.js`, `js/dashboard.js` | Driving rules, road layout, signs and dashboard |
| `js/wallet.js`, `js/pitstop.js` | Money, upgrades, insurance and fuel stops |
| `js/parking.js`, `js/parking-art.js` | Lots, parking timing, art and pillar recall |
| `js/coffee.js`, `js/coffee-deck.js`, `js/coffee-till.js` | Drive-thru challenges, controls and payouts |
| `js/coffee-window.js`, `js/coffee-board.js`, `js/coffee-hud.js` | Drive-thru art and prompts |
| `js/coffee-rush.js`, `js/coffee-rush-art.js` | Café movement, spills, scoring and HUD |
| `js/coffee-line.js` | Batch race, moving pickup rail and regulars |
| `js/king-street.js`, `js/king-street-art.js` | Storefront collision grid, 504 schedules and balance finale |
| `js/cameras.js`, `js/camera-hud.js` | Speed targets, flash timing and gauge |
| `js/police.js`, `js/police-art.js` | Roadside encounter, scoring and illustrations |
| `js/sardines.js`, `js/sardines-scene.js`, `js/sardines-hud.js` | Boarding puzzle, crowd and Presto reader |
| `js/union.js`, `js/union-scene.js`, `js/union-hud.js` | Union Sprint crowd, ticket, food, PRESTO and boarding |
| `js/graphics.js`, `js/looks.js`, `js/sprites.js`, `js/scene.js`, `js/streets.js` | Canvas drawing, themes, sprites and scenery |

Run all suites, including parking, themes and TTC boarding, with Node.js.

```sh
node --test tests/*.test.cjs
```

### Try a new game

Start with [Signal](tests/browser/round.spec.cjs), a one-button example installed only in a browser test. From `tests/browser`, run `node build.cjs` and `npx playwright test round.spec.cjs` after [setup](#game-checks). The test plays the game from the menu, shortcut and code, checks Daily, then removes it. Public play stays at three games.

1. Define the [round](js/round.js) in a game script loaded before [the cards](js/assets/lineup.js). Set the title, duration, required hits, controls, hint and result captions. Keep mutable data on `state.task`. Use the supplied random source only for setup and gameplay.
2. Handle taps in `press` and held keys in `update` with `actions.down`. Call `actions.hit` or `actions.miss` once per attempt. Return true from `update` to end early. The shared clock handles timeout unless the game sets `ownsClock`. Keep drawing free of game logic.
3. Register the event once. Give it a unique ID, Daily slot, digit and six-digit code. Reuse an icon with `icon` or draw one in [menu art](js/assets/menu-art.js) under the ID. Write a short `help` line and a `ready` cue for touch and keyboard. Choose an existing gesture profile when needed.
4. Use the default score and timer display first. See [Coffee Rush](js/coffee-rush.js) for a custom `createHud` and [cameras](js/cameras.js) for a custom `outcome` with receipt notes. The controller applies completion points once. Check pause, replay, offline play and seeded outcomes before changing the lineup.

## Game checks

Every build reports raw and gzipped size. Release PRs, nightly runs at 08:27 UTC and manual runs also exercise the current games and offline launch in Firefox and WebKit. Chromium samples five seconds of play on each difficulty for codes 500007, 500003 and 900006. Treat warnings above 160 KiB compressed or 50 ms at the 95th percentile as prompts to compare runs on similar hardware. Dependabot groups weekly updates for test tools and Actions into separate PRs.

[GitHub Actions](.github/workflows/game.yml) checks JavaScript syntax, runs the Node.js suites and builds the site using `vercel.json` on pull requests and pushes to both `develop` and `main`. The `game` check fails if a PR targets `main` from any branch other than this repository’s `develop`. It checks the homepage and assets in `dist/`, then runs Daily Commute in Chromium with a keyboard and an emulated touchscreen laptop. The Android suite checks swipes, pedals, rotation, fullscreen fallback and offline play. The Apple suite runs in Chromium and in WebKit during extended checks. It covers rotation, simulated safe areas and keyboard height, Home Screen launch and replay. Unsupported devices and the full lineup still show the pause notice. Vercel handles previews and production deployments separately.

The final `game` result requires all three parallel jobs. The quality job runs ESLint, checks local Markdown file links and verifies the spec index. Simulation prints Node coverage for loaded game scripts, excluding browser-only execution. Browser tests use [a shared fixture](tests/browser/fixtures.cjs) to catch page exceptions, console errors and failed requests across tabs. Download the `browser-failures` artifact within seven days for traces, screenshots and JUnit results.

To run the build and browser checks locally, use Node.js 24 and Python 3. From the repository root, run the following commands.

```sh
cd tests/browser
npm ci
npx playwright install --only-shell chromium
npm test
# Optional extended run
npx playwright install firefox webkit
npx playwright test --config extended.config.cjs
```

After setup, run `npm test` in `tests/browser` to repeat the checks. The test server uses port 4173 on localhost. Playing the game offline requires no installation.

After installing the browser dependencies, run these checks from the repository root.

```sh
tests/browser/node_modules/.bin/eslint -c tests/browser/eslint.config.cjs js scripts/*.cjs tests/*.cjs tests/browser/*.cjs
node scripts/check-docs.cjs
node --test --experimental-test-coverage --test-coverage-include='js/**/*.js' tests/*.test.cjs
```

### Visual review and accessibility

Chromium runs axe and keyboard focus checks on the title and three menus. The [visual workflow](.github/workflows/visual.yml) compares eleven offline screens against the PR base using a fixed clock and replay codes. Changes are advisory. If a comparison fails, open the job log and download `visual-review` within seven days for the original, proposed and difference images. No screenshots go into the game.

To reproduce the comparison from `tests/browser`, run `node build.cjs` and then `VISUAL_BASE=/path/to/base-checkout npx playwright test -c visual.config.cjs`. Point the variable at the root of a clean checkout of the base revision.

## Release notes

[CHANGELOG.md](CHANGELOG.md) is the source for player-facing release notes. Write from the playable changes you verified. Leave out spec numbers, design documents, tickets, commit lists and test reports. Skip internal refactors, tooling and documentation edits unless they change how someone plays.

**During development** add one short bullet under **Unreleased** for each visible change. Name the game or screen and tell players what they can do or what now works. Replace the empty-state sentence with the first entry. Use only the headings you need, in this order.

```markdown
## Unreleased

### Added

- **Game or screen** — New feature and where to find it.

### Changed

- **Game or screen** — What works differently and how to play now.

### Fixed

- **Game or screen** — What used to go wrong and when it now works.

### Removed

- **Game or screen** — What went away and any alternative.
```

**When Christine requests a release** compare the playable changes on `develop` with `main`. Combine duplicates, drop reverted changes and verify any controls or replay codes in the game.

1. In a docs PR against `develop`, move the release bullets from **Unreleased** to `## YYYY-MM-DD · Short title` using the planned Toronto release date. Put the newest entry first. Optionally end with a **Try it** line for a verified shortcut or code.
2. Keep pending changes under **Unreleased**, or write “No player-facing changes yet.” Skip the dated entry and docs PR if nothing changed for players.
3. Refresh the three [README highlights](README.md#release-notes) and the matching list in [Settings](toronto-traffic-tycoon.html#releaseNotes). Put the newest first. Show the Toronto release date once above both lists and omit development labels. The [offline test](tests/browser/offline.spec.cjs) checks that the two lists match.
4. Once the notes are on `develop`, use the same player-facing summary in the release PR. Keep the test result separate. If the date or scope changes, update the notes before the production merge.

## Vercel deployments

Merge task PRs into `develop` to playtest changes together without a deployment. In a clean checkout dedicated to playtesting, run `git switch develop`, `git pull --ff-only origin develop` and open `toronto-traffic-tycoon.html` locally.

When Christine requests a release, [prepare the release notes](#release-notes), [compare develop with main](https://github.com/TangoMango223/toronto-traffic-tycoon/compare/main...develop) and open a draft PR with `gh pr create --draft --base main --head develop`. Verify that the PR head is the playtested `origin/develop` commit, review the full diff against `origin/main` and wait for the `game` check. If either branch changes, review and test again. Christine merges the release with **Create a merge commit** to preserve the shared history. Keep both branches.

Each merge to `main` publishes the batch automatically. The [branch rules](vercel.json) match all branches with `**` and enable automatic deployments for `main` only. [Vercel gives the matching enable rule priority](https://vercel.com/docs/project-configuration/git-configuration).

To share a build for playtesting, open [Deployments](https://vercel.com/tango-mango-time/toronto-traffic-tycoon/deployments) and choose **Create Deployment**. Enter the tested PR commit SHA for an exact build or the full feature branch name for its latest commit. Confirm the feature branch and **Preview** environment, then choose **Create Deployment** and share the resulting URL.
