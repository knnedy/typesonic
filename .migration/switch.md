# switch

2026-12-17, transformation engine (legacy `default` style, existing classes kept). Migrated.

## Changed

`switch.tsx` uses the Base UI `Switch`, with `data-checked`, `data-unchecked` and `data-disabled` classes. No Radix imports remain in this component's files.

## Left alone

Nothing related was skipped.

## Behavior changes

The root is a `<span role="switch">` with a hidden input instead of a `<button>`.

## Verify by hand

Toggle each setting by mouse, by label and with Space.
