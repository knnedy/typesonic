# tooltip

2026-12-17, transformation engine (legacy `default` style, existing classes kept). Migrated.

## Changed

`tooltip.tsx` uses `Portal > Positioner > Popup`, and `delayDuration` is now `delay`. In `typing-test-header.tsx` the trigger now renders the `Button` itself; before, it wrapped one button inside another. The settings and history triggers use `render`. No Radix imports remain in this component's files.

## Left alone

Nothing related was skipped.

## Behavior changes

`sideOffset` no longer includes the arrow size, so the default went from 0 to 10 to keep the same gap.

## Verify by hand

Hover each of the four header buttons, then Tab to the sound and fullscreen buttons.
