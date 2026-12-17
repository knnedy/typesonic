# Handoff

## Status

Stage 2 (architecture) in progress on `upgrade/modernize`.

## Done

- Stage 0: baseline recorded, no pre-existing failures.
- Next.js 16.5.3, React 19.3.1, ESLint flat config. `npm run lint` now runs `eslint .` without the vendored skills folders.
- Tailwind 4.3.5. All screenshots match the baseline.
- `AGENTS.md` points at the docs bundled in `node_modules/next/dist/docs`. `next dev` maintains this file itself, so commit its changes.
- Fixed along the way: the React hydration error #418, caused by buttons nested inside tooltip triggers.
- Radix to Base UI: all 13 wrappers migrated and the Radix packages removed. Reports are in `.migration/`.
- Minor and patch updates applied. `npm audit` reports 0 vulnerabilities. The new Geist version redraws letter shapes slightly; layout is unchanged.
- lucide-react 1.94. Brand icons are gone from it, so `src/components/github-icon.tsx` holds the GitHub one.
- motion 15. All screenshots identical.
- TypeScript 6.0.3, pinned with `~` because the lint config needs a version below 6.1.
- @types/node 26, matching the installed Node.
- shadcn switched to `base-nova` and all 16 components reinstalled from stock. `cn` now comes from shadcn's `cn` package, and `tw-animate-css` replaced `tailwindcss-animate`.
- Stage 2: vitest added (`npm test`), plus a `npm run typecheck` script.
- Stage 2: typing engine in `src/engine`, written test-first. Practice texts cleaned of characters a keyboard can't type. See `docs/adr/0001`.
- Stage 2: safe versioned storage, plus session, settings and history stores. Not connected to the UI yet. See `docs/adr/0002`.

## Next 3 steps

1. Connect the UI and delete the old store.
2. Move files into the feature-based tree.
3. Next.js conventions and routes.

## Half-done files

None.

## Baseline (before upgrades)

- node 26.13.0, npm 11.20.0
- next 15.3.4, react 19.0.0, tailwindcss 4.0.9, typescript 5.7.3, eslint 9.21.0
- shadcn: style `default` (legacy), base `radix`, 16 components, 13 of them on Radix
- `/` is static: 112 kB page, 213 kB first load JS
- `npm audit`: 16 vulnerabilities (2 critical); the installed Next.js is affected
- Screenshots cover 12 themes in light and dark, plus select, settings and history. They live outside the repo.

## Decisions

- ESLint: stay on 9. Three plugins used by eslint-config-next (react, import, jsx-a11y) don't support 10 yet.
- Cache Components: not enabled. The upgrade codemod's `instant = false` exports were dropped because they need it.
- Themes: there are 12 including `default`, not 15+. Preserve those 12.
- shadcn: stock `base-nova` style on Base UI, so `shadcn add` delivers Base UI components. The old look is not preserved, because the app will be fully redesigned on top of this.
- TypeScript: stay below 6.1, the limit in eslint-config-next 16.5.3.

## Known bugs (fix in Stage 3)

- Finishing the text early skips `endTest`: nothing reaches history or personal best.
- Ending and restarting within a second leaves the old timer running, so time counts down twice as fast.
- Reloading mid-test restores an active test with no timer (the whole store is persisted).
- Multi-line code tests can't be completed: the single-line input can't hold a newline.
- WPM counts typed words, right or wrong, instead of correct characters / 5.
- Keyboard layout and instant feedback settings are saved but change nothing.
- The card theme and next-themes both write localStorage `theme`, so picking a card theme overwrites the light/dark choice.

## Noticed (fix in Stage 2 or 5)

- Dev-only hydration warning: next-themes sets `class` and `style` on `<html>` before React loads. The usual fix is `suppressHydrationWarning` on `<html>`.
- The bottom "Start Typing Test" button on the home page does nothing.
- The whole page renders in Geist Mono: both font classes are on `<body>`.
- History shows the oldest test first but gives it the highest number.
