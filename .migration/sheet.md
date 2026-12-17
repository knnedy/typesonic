# sheet

2026-12-17, transformation engine (legacy `default` style, existing classes kept). Migrated.

## Changed

`sheet.tsx` uses the Base UI `Dialog` with `Backdrop` and `Popup`. The settings and history triggers use `render`. No Radix imports remain in this component's files.

## Left alone

Nothing related was skipped.

## Behavior changes

None seen in the open, close, Escape, backdrop and focus-return checks.

## Verify by hand

Open settings and history, then close each with Escape, the X and a click outside. Focus returns to the button.
