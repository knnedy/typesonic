# 2. Three small stores and one safe storage module

Date: 2026-12-17. Status: accepted.

## Context

One store held the running test, settings, history and open panels, and saved all of it. Reloading mid-test restored a test that could never end, and damaged saved data could break the app.

## Decision

- `session` holds the running test and its result. It is never saved.
- `settings` and `history` are saved under `typesonic:` keys with a version number.
- Open panels and fullscreen are local component state.
- All saved data goes through `src/lib/storage.ts`, which never throws. Each store checks what it loads: bad settings fall back to their default, and bad history entries are dropped.
- Personal bests are kept per mode (difficulty and duration). Only tests that ran to the end can set one.
- History keeps the newest 500 results, so it can't fill localStorage.
- Data from before this change is deleted on load, because its scores were calculated differently.

## Consequences

Settings and history stores don't know about the session. The session store depends on both, and on the engine.
