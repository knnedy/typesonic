# select

2026-12-17, transformation engine (legacy `default` style, existing classes kept). Migrated.

## Changed

`select.tsx` uses `Portal > Positioner > Popup > List`. Both selects (difficulty and keyboard layout) now pass `items`, because Base UI would otherwise show the raw value in the trigger. No Radix imports remain in this component's files.

## Left alone

The sheet was migrated first on purpose: a Base UI select can't be used inside a Radix dialog, whose focus trap blocks it.

## Behavior changes

`position` is replaced by `alignItemWithTrigger`, default `false` to keep the menu below the trigger. The menu height is now also limited to the space available on screen. `onValueChange` can receive `null`, which the call sites ignore.

## Verify by hand

Pick a difficulty by mouse, by arrow keys, and by typing its first letter. Repeat with the layout select in settings.
