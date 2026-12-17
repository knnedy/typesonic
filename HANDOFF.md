# Handoff

## Status

Stage 1 (upgrades) in progress on `upgrade/modernize`.

## Done

- Stage 0: baseline recorded, no pre-existing failures.
- Next.js 16.5.3, React 19.3.1, ESLint flat config. `npm run lint` now runs `eslint .` without the vendored skills folders.
- Tailwind 4.3.5. All screenshots match the baseline.
- `AGENTS.md` points at the docs bundled in `node_modules/next/dist/docs`.
- Radix to Base UI (10 of 13): button, badge, label, separator, progress, switch, toggle, toggle-group, tabs, scroll-area. Reports are in `.migration/`.

## Next 3 steps

1. Radix to Base UI, one component per commit. Next: tooltip.
2. Remove the Radix packages.
3. Remaining packages, one commit per major.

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

- Cache Components: not enabled. The upgrade codemod's `instant = false` exports were dropped because they need it.
- Themes: there are 12 including `default`, not 15+. Preserve those 12.
- shadcn: keep the current look and rewire the existing files. No `base-default` style exists.
- TypeScript: stay below 6.1, the limit in eslint-config-next 16.5.3.

## Known bugs (fix in Stage 3)

- Finishing the text early skips `endTest`: nothing reaches history or personal best.
- Ending and restarting within a second leaves the old timer running, so time counts down twice as fast.
- Reloading mid-test restores an active test with no timer (the whole store is persisted).
- Multi-line code tests can't be completed: the single-line input can't hold a newline.
- WPM counts typed words, right or wrong, instead of correct characters / 5.
- Keyboard layout and instant feedback settings are saved but change nothing.
- React hydration error #418 on every load. Likely cause: `TooltipTrigger` in the header wraps a `Button`, so a button sits inside a button. The tooltip migration should fix it.
- The card theme and next-themes both write localStorage `theme`, so picking a card theme overwrites the light/dark choice.

## Noticed (fix in Stage 2 or 5)

- The bottom "Start Typing Test" button on the home page does nothing.
- The whole page renders in Geist Mono: both font classes are on `<body>`.
- History shows the oldest test first but gives it the highest number.
