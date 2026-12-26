# 016 · iPhone and iPad landscape play

[Tasks](tasks.md) · [Mobile availability](../008-mobile-availability/spec.md) · [Shared controls and sketches](../015-mobile-playtest/spec.md#two-thumb-sketch)

Use the existing [three-game layout](../012-three-game-focus/spec.md) in Safari and when opened from the Home Screen. Leave the rules, timing, replay codes and graphics alone. Use the same swipes, two-thumb controls and optional movement buttons as Android.

```text
Portrait                  Landscape in Safari or from the Home Screen
Turn sideways             | inset | Look                 Settings  Help | inset |
Check Rotation Lock       |       |         Daily Commute               |       |
                          |       |     Game Modes   Cheat Codes        |       |
                                     space for the Home indicator
```

- Accept iPhone and iPad, including a touch iPad using a desktop browser identity. Keep Mac and touchscreen laptop controls unchanged. Preserve the mobile notice for the full lineup and unsupported devices.
- Keep Safari usable with browser bars visible. Respect safe areas on both edges. Show Fullscreen only when the browser offers it. Launching from the Home Screen is optional.
- Pause on rotation, app switching and leaving fullscreen. Clear held gestures and pedals. Keep any typed code and require Resume after an interruption.
- Check 401 Express, Speed Camera Hell and Coffee Rush, the keyboard, short screens, replay and offline startup. Verify in WebKit and record any remaining device checks.

## Decisions for review

- Christine requested Apple support in its own PR after Android. Reuse the approved landscape design and icons. Include iPad and test both mobile and desktop browser identities.
