# button

2026-12-17, transformation engine (legacy `default` style, existing classes kept). Migrated.

## Changed

`button.tsx` uses the Base UI `Button` primitive instead of a native button with `Slot`. The `asChild` prop is gone; use `render`. No Radix imports remain in this component's files.

## Left alone

Nothing related was skipped.

## Behavior changes

`type` defaults to `button`, so a button inside a form no longer submits it unless `type="submit"` is set.

## Verify by hand

Tab to a button, then press Enter and Space.
