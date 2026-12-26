# Toronto Traffic Tycoon design principles

Version 1.0 · December 24, 2026

## What players can count on

- **Pace.** Give players time to read before the challenge clock starts. Follow [instruction timing](../../specs/009-instruction-timing/spec.md) for countdowns and **Wait for me**. Run each challenge in real time. Show consequences immediately and move to the next scene without a separate confirmation.
- **Controls.** Give each challenge a distinct skill. Support keyboard, touch and pause on [supported devices](../../specs/008-mobile-availability/spec.md). Use visual cues that work without sound and remain clear in greyscale.
- **Toronto.** Use original characters and scenes, chunky handmade pixel art and local jokes that still land when players miss a cue. Keep the original sunset palette in Retro Sunset and follow the [theme guide](../../specs/005-commute-themes/spec.md) for other looks.
- **Offline play and replays.** Opening [the game](../../toronto-traffic-tycoon.html) locally must work without a server. Within a release, a commute code reproduces the same stop order and challenges.

## Before coding a new design

Show Christine a sketch and draft spec for review. Keep tuning choices provisional until playtested. Follow the [agent instructions](../../AGENTS.md#design-and-implementation) for approvals and the [spec index](../../AGENTS.md#spec-index) for numbered feature folders. Record player expectations in `spec.md`, implementation decisions in the plan and verified progress in `tasks.md`.
