# Project

2026-12-17, whole-project migration, transformation engine (legacy `default` style, existing classes kept). 13 of 13 wrappers migrated.

## Dependency swap

Added `@base-ui/react`. Removed all 12 `@radix-ui/react-*` packages after the last component.

## App code

- Triggers in the header, settings and history panels use `render` instead of `asChild`.
- Both selects pass `items`, and the duration tabs are controlled with `value`.
- A search of `src` for Radix imports, `asChild`, `data-[state=...]` and `delayDuration` finds nothing.

## Follow-up

`components.json` now uses the `base-nova` style, and all 16 components in `src/components/ui` were reinstalled from stock. The per-component reports describe the earlier hand-migrated versions.

## Result

Lint, typecheck and build pass. Screenshots match the baseline except for a slightly shorter history scrollbar thumb and 4 pixels around the tooltip arrow. 0 wrappers remain on Radix.
