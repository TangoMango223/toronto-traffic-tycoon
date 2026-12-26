# Android playtest tasks · 015

[Spec](spec.md) · [Findings and plan](plan.md) · [Current mobile pause](../008-mobile-availability/spec.md)

- [x] T001 Check all three games with emulated touch, measure the existing buttons and draft the landscape layout.
- [x] T002 Record the Android scope, touch measurements and browser checks. Reserve iPhone for a separate PR.

## Android implementation

- [x] T003 Try landscape entry, browser fallback, safe areas and pause on interruption in the three-game build.
- [x] T004 Test steering while holding a pedal on `500007`, including cancelled swipes and accidental honks.
- [x] T005 Verify precise holds, releases, the roadside stop, both documents and all replies on `500003`.
- [x] T006 Verify single steps, long walks, ordering, pickup and boarding on `900006`.
- [x] T007 Complete Daily and replay in both browser and offline builds. Check short screens, code entry, desktop controls and the paused fallback.
- [ ] T008 (codex, in progress) Playtest on an Android phone and tablet. Emulation passed. Physical devices were unavailable to check the system keyboard, gesture edges, both navigation modes and frame pacing. Christine decides when to release.
- [x] T009 Review both Game Modes layouts and verify the new pedal and café action icons during landscape play.
