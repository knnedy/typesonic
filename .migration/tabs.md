# tabs

2026-12-17, transformation engine (legacy `default` style, existing classes kept). Migrated.

## Changed

`tabs.tsx` uses Base UI `Tab` and `Panel`, with `data-active` and `aria-disabled` classes. `typing-test-content.tsx` now passes `value` instead of `defaultValue`: uncontrolled Base UI tabs clear the selection when the selected tab is disabled, which set the duration to `NaN` and ended the test. No Radix imports remain in this component's files.

## Left alone

Nothing related was skipped.

## Behavior changes

Arrow keys move focus without selecting; press Enter or Space to select. Radix selected on focus.

## Verify by hand

Pick 60s, start a test, and check it keeps running with 60s still selected.
