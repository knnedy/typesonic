# label

2026-12-17, transformation engine (legacy `default` style, existing classes kept). Migrated.

## Changed

`label.tsx` renders a native `<label>`. Base UI has no label primitive. No Radix imports remain in this component's files.

## Left alone

Nothing related was skipped.

## Behavior changes

Radix blocked text selection on double-click in script. The existing `select-none` class covers it.

## Verify by hand

Click each label in settings; its switch toggles.
