# badge

2026-12-17, transformation engine (legacy `default` style, existing classes kept). Migrated.

## Changed

`badge.tsx` uses `useRender` and `mergeProps` instead of `Slot`. The `asChild` prop is gone; use `render`. No Radix imports remain in this component's files.

## Left alone

Nothing related was skipped.

## Behavior changes

None.

## Verify by hand

The version badge in the page header looks the same.
