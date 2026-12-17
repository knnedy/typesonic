# separator

2026-12-17, transformation engine (legacy `default` style, existing classes kept). Migrated.

## Changed

`separator.tsx` uses the Base UI `Separator`. The `decorative` prop is gone. No Radix imports remain in this component's files.

## Left alone

Nothing related was skipped.

## Behavior changes

Separators were hidden from screen readers (`role="none"`). They now always have `role="separator"`.

## Verify by hand

Lines between settings sections and in the page footer look the same.
