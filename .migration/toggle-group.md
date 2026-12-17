# toggle-group

2026-12-17, transformation engine (legacy `default` style, existing classes kept). Migrated.

## Changed

`toggle-group.tsx` uses the Base UI `ToggleGroup` with `Toggle` items. No Radix imports remain in this component's files.

## Left alone

Nothing related was skipped.

## Behavior changes

`type="single"|"multiple"` is replaced by a `multiple` boolean, and the value is always an array.

## Verify by hand

Not used in the app yet, so it is only covered by types and the build.
