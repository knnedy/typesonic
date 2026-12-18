# Handoff

## Status

Stage 3 (sounds, feel and correctness) complete on `upgrade/modernize`. Stage 4 (content, stats, features) in progress.

## Done

- Stage 0: baseline recorded, no pre-existing failures.
- Next.js 16.5.3, React 19.3.1, ESLint flat config. `pnpm lint` now runs `eslint .` without the vendored skills folders.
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
- Stage 2: vitest added (`pnpm test`), plus a `pnpm typecheck` script.
- Stage 2: typing engine in `src/engine`, written test-first. Practice texts cleaned of characters a keyboard can't type. See `docs/adr/0001`.
- Stage 2: safe versioned storage, plus session, settings and history stores. Not connected to the UI yet. See `docs/adr/0002`.
- Stage 2: the UI runs on the new engine and stores, and the old store is deleted. This fixed early finishes not being saved, the double-speed timer, the stuck test after a reload, multi-line code tests, WPM scoring, the theme key conflict, the instant feedback setting and history order.
- Stage 2: files moved into the feature-based tree. See `docs/adr/0003`.
- Stage 2: `/` opens the test, `/about` has the marketing content. Shared header and footer, error and not-found pages, share image, metadata, and Geist Sans for text with Geist Mono for the prompt.
- Stage 3: recorded key sounds with four packs (Cream is the default; Topre and Buckling Spring were dropped after user feedback), press and release sounds, volume and a mistake knock. See `docs/adr/0004`.
- Switched from npm to pnpm.
- Sound packs settled with the user.
- Typing starts the test: no Start button, Tab then Enter for a new test, Escape to end, and a message when the text loses focus. Focus mode hides controls only while typing.
- Smooth caret that follows the next letter and keeps the next line in view. Only the word being typed re-renders.
- Time left and live WPM above the text, with a switch to hide WPM.
- Keyboard layouts: Dvorak, Colemak and Workman remap a US-style keyboard. Accents, IME input and phone punctuation no longer cause false mistakes.
- Playwright smoke tests in `e2e/` (`pnpm test:e2e`, uses the installed Chrome). Stage 3 is complete.
- Stage 4, content: text never runs out. Modes are common words (default, with punctuation and numbers), 4,500 prose passages in three levels, and 3,200 code snippets in six languages. Enter fills in code indentation.
- Stage 4, statistics: results with raw WPM, consistency and a speed chart. History page with filters, charts, personal bests, export and import. Per-key totals are saved for the next features. See `docs/adr/0006`.
- Ghost races: "Race your best" shows a second caret at the pace of your personal best.
- Weak key practice: a mode that picks common words with your five slowest or most missed letters.
- Keyboard heatmap on the history page: accuracy or speed of every key, in the chosen layout.
- Quotes and your own texts: two new modes. See `docs/adr/0005` and `docs/adr/0007`.
- Redesign started: PRODUCT.md written; new typing screen (calm page, sonic violet, live keystroke waveform, results in place, page steps back while typing).
- Option bar: every test option in one slim row; charts switch to a readable table.
- History tables share one full-width style; the first key only wakes blurred text.
- Seven complete themes (colours for light and dark, typing font, caret shape, corners) in `src/app/themes.css`, with live previews in a new settings panel. Old theme names fall back to Sonic.
- Eight themes, each with its own interface and typing font (`src/app/fonts.ts`), Dusk added. Dark mode is the default. Theme cards show a typing sample with the theme's own caret.
- Settings: key sounds and keyboard layout are picked from tiles instead of dropdowns.
- About page rewritten from PRODUCT.md (the old one claimed badges and 12 themes). Shortcut keys share `src/components/key.tsx`.
- 404 and error pages share `StatusPage`: a misspelled line with a caret, then the way back.
- Logo chosen by the user: "wave and caret" (one sound wave, then the caret), in `src/components/mark.tsx`.
- Favicon (SVG for light and dark tabs, plus .ico), Apple touch icon, app icons and web manifest, drawn by `node scripts/icons.mjs`. Next.js's leftover public SVGs removed.
- Share image redrawn: the mark, the About headline and a typed line, in Geist.
- Audit (impeccable + axe, 8 themes × light/dark): heatmap rebuilt so it reads in every theme (tints of the accent, then the accent, then the mistake colour).
- Light modes: accent, grey text and mistake colours darkened just enough to pass 4.5:1 on the option bar and tinted buttons.
- The heatmap's Accuracy/Speed switch uses the same style as Keyboard/Table.
- Below 66rem the typing text is under 24px, so letters still to type get body-text contrast there (`--untyped-text`).
- SEO: shared metadata in `src/lib/site.ts` (`pageMetadata` gives each page its canonical, Open Graph and X cards), theme colour, sitemap, robots, WebApplication JSON-LD on `/`. History is noindex.
- Motion pass (emil-design-eng): `ease-snappy` and `ease-drawer` curves, press scale on everything pressable, faster results and settings sheet, quick return from blur and focus mode, no animation on keyboard actions.
- DESIGN.md written from the code (north star "The Quiet Instrument": calm, precise, tactile; flat with tonal layers), plus the `.impeccable/design.json` sidecar.
- Header redesigned: one tray with a Test/History page switch and custom icons (sound wave that flattens when muted, half-moon mode icon, sliders for settings), all with tooltips.
- Shareable result card (`src/features/share`): "Share result" after a test draws a 1200×630 picture in the current theme (speed, accuracy, details, a 64-bar speed strip) to copy, save or send.
- Hydration: the typing test renders after hydration (`useHydrated` in `src/lib/use-hydrated.ts`), since saved settings only exist in the browser; header toggles keep a fixed accessible name.
- History filters are one option-bar tray: a Content menu and Length tabs.
- Content scripts: text helpers take a `Script` (letters, capitals, abbreviations); English output unchanged.
- Texts in Spanish, French and German (Gutenberg books, featured Wikipedia articles, Wikiquote) and Swahili (long Wikipedia articles, 4,200 methali), from `scripts/content/languages.mts`. Prose splits into thirds by hardness; each language has its own 1,000 common words.
- Text language menu for words, prose and quotes (`textLanguage` setting, keys such as `words-es`, `prose-easy-fr`); Spanish word tests open questions with ¿ and ¡; word lists download when picked.
- "Type accents exactly" setting (off by default): plain letters count for accented ones (e for é, n for ñ, ? for ¿) through the engine's `accentsOptional`.
- Offline, step 1: when a text file can't download, the deck deals from a file of the same set it has, or a stand-in the service worker marks with `x-stand-in` (never kept under the missing name). Offline message for sets never opened.
- Offline, step 2: `public/sw.js` service worker. Pages network-first (3 s, then the saved copy); hashed code kept once; sounds and texts served saved and refreshed behind; a saved file of the same set stands in for a missing text file. `/offline.json` lists what to save on install (sound packs, one file per English set). Old code is dropped 7 days after a new version stops using it.
- Offline, step 3: `src/features/offline/offline-support.tsx` registers the worker in production and reports files loaded before it took over (fonts). Playwright blocks service workers except in `e2e/offline.spec.ts`.
- Repo renamed to `knnedy/typesonic` (package name, README, footer link).

## Next 3 steps

1. Merge `upgrade/modernize` into `main` so Vercel deploys it (the user's call).
2. On the live site: check offline use, the install prompt, and an update after a new deploy.
3. Every few months, run `pnpm content` with more sources instead of live texts. Live Wikipedia and issue tracker setup (Part C) were dropped by the user.

## Half-done files

- None.

## Baseline (before upgrades)

- node 26.13.0, npm 11.20.0
- next 15.3.4, react 19.0.0, tailwindcss 4.0.9, typescript 5.7.3, eslint 9.21.0
- shadcn: style `default` (legacy), base `radix`, 16 components, 13 of them on Radix
- `/` is static: 112 kB page, 213 kB first load JS
- `npm audit`: 16 vulnerabilities (2 critical); the installed Next.js is affected
- Screenshots cover 12 themes in light and dark, plus select, settings and history. They live outside the repo.

## Decisions

- User feedback: the old look was an eyesore, and borrowed retro themes (crosswords, stations, books) read as 2017. The redesign aims at modern products (Linear, Vercel, Raycast, Apple) with its own character: the sound waveform.
- `pnpm add` can create a `pnpm-workspace.yaml` that exempts packages from the one-day release age rule. Don't commit it without asking.
- The project uses pnpm. Do not add `packageManager` to `package.json`: pnpm 12 then writes a lockfile that pnpm 9 cannot read, which can break deploys.
- Content is collected ahead of time (`pnpm content`); see `docs/adr/0005`. Results from before it are deleted (user decision).
- Results from before Stage 2 are deleted, not migrated (user decision).
- `/` is the typing test and `/about` holds the marketing content.
- The whole UI will be redesigned on stock shadcn, so the current look is temporary.
- ESLint: stay on 9. Three plugins used by eslint-config-next (react, import, jsx-a11y) don't support 10 yet.
- Cache Components: not enabled. The upgrade codemod's `instant = false` exports were dropped because they need it.
- Themes: replaced by eight complete looks (user decision); CLAUDE.md's "15+ themes" is out of date.
- shadcn: stock `base-nova` style on Base UI, so `shadcn add` delivers Base UI components. The old look is not preserved, because the app will be fully redesigned on top of this.
- TypeScript: stay below 6.1, the limit in eslint-config-next 16.5.3.

## Known bugs

- None open.

## Noticed (settle before launch)

- The footer no longer links to a leaderboard, because none exists.
