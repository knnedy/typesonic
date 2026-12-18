# TypeSonic

Typing test and trainer: words, prose, quotes, code, weak keys and your own
texts; 15-120s tests, 8 themes, history/stats, focus mode, keyboard layouts,
recorded key sounds.
Next.js (App Router) + React + TypeScript + Tailwind + Zustand + shadcn/ui (Base UI).

## Commands (adjust to package.json)

- Package manager: pnpm (pnpm-lock.yaml). Do not switch without asking.
- `pnpm dev`, `pnpm build`, `pnpm lint`, `pnpm test`, `pnpm typecheck`
- `pnpm content` collects the typing texts again (slow, cached in `.content-cache`)
- `pnpm test:e2e` builds the app and tests it in the installed Chrome

## Rules

- Strict bottom-up dependency order; ask before big structural changes.
- Use current Next.js conventions (check version-matched docs via AGENTS.md).
- Typing engine logic lives in pure, tested functions, separate from React.
- Comments max 2 lines. Conventional commits, one per feature.

## UI

- 8 themes, each a complete look (colours for light and dark, interface and
  typing fonts, caret, corners) in `src/app/themes.css`. Reuse the tokens;
  every theme must keep working and pass contrast in light and dark.
- impeccable: design direction, critique, audit, polish. emil-design-eng: motion and interaction detail.
- PRODUCT.md and DESIGN.md (created by impeccable init) are the source of truth if the two skills disagree.
- Tailwind v4 canonical classes. Respect prefers-reduced-motion.

## Git

- Commit messages must not include Co-Authored-By, "Generated with Claude Code", Claude-Session, or any AI attribution trailer.
