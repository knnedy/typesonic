# progress

2026-12-17, transformation engine (legacy `default` style, existing classes kept). Migrated.

## Changed

`progress.tsx` adds the Base UI `Track`. The primitive sets the fill width, replacing the manual `translateX`. No Radix imports remain in this component's files.

## Left alone

Nothing related was skipped.

## Behavior changes

The value now reaches assistive tech through `aria-valuenow`. The old wrapper never passed it on.

## Verify by hand

Finish a test and check the personal best bar.
