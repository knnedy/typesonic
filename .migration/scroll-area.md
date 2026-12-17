# scroll-area

2026-12-17, transformation engine (legacy `default` style, existing classes kept). Migrated.

## Changed

`scroll-area.tsx` uses the Base UI parts. Opacity classes keep the scrollbar hidden until hover or scroll, as Radix did by default. No Radix imports remain in this component's files.

## Left alone

Nothing related was skipped.

## Behavior changes

The scrollbar thumb is slightly shorter. The viewport can take keyboard focus when it overflows.

## Verify by hand

Open history with several results, hover, and scroll.
