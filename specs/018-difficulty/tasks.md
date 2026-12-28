# 018 · Difficulty tracker

[Spec](spec.md) · [Game](../../toronto-traffic-tycoon.html)

- [x] T01 Sketch the menu, agree on the pace of each level and record Christine’s decisions.
- [x] T02 Add shared difficulty profiles, menu controls and saved preferences. Keep replays consistent.
- [x] T03 Check records, score cards and the three games on every level.
- [x] T04 Test keyboard, touch, offline play and storage failures. Update the guide and release notes.

## Verification

All 116 Node tests and 87 Chromium checks passed. The nine difficulty checks in Firefox, WebKit and emulated iPhone WebKit passed too. The same idle Daily run on code 261226 produced 1,184 points on each level. Receipt and Copy Card showed the chosen level.

Mobile checks used emulation. For player feedback, compare the same code on Easy and Hard, then try Medium. Check whether the first flash feels fair and the café controls respond quickly enough.
