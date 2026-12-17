# 3. Feature-based file tree

Date: 2026-12-17. Status: accepted.

## Decision

- `src/engine`: typing logic. Imports nothing from the rest of the app.
- `src/features/<name>`: one folder per feature, holding its components, store and hooks side by side.
- `src/components/ui`: stock shadcn components. `src/components`: small pieces shared between features.
- `src/lib`: helpers that know nothing about the app's features.
- `src/app`: routes, layouts and metadata only.

Imports point down this list: app, then features, then components, engine and lib. Between features, `typing-test` may use `content`, `history`, `layouts`, `settings`, `sounds` and `themes`. `settings` may use `history`, `layouts`, `sounds` and `themes`. `sounds` reads the settings store. `content` and `history` use each other: weak key practice reads the key totals, and the history page names content and grades keys. `backup` uses every feature that saves data.

## Consequences

A new feature is a new folder. Deleting one shows everything it was used by through broken imports.
