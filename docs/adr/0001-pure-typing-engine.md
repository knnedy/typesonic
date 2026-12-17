# 1. Pure typing engine that keeps every keystroke

Date: 2026-12-17. Status: accepted.

## Context

The typing logic lived inside one Zustand store. It couldn't be tested alone, counted time with `setInterval`, and scored typed words instead of correct characters.

## Decision

- `src/engine` holds pure functions with no React, browser or clock access. Callers pass the current time in.
- A session takes the whole new input value, not key events. That covers typing, backspace, autocorrect and IME the same way.
- Every inserted and deleted character is kept with its time. All scores are computed from that log.
- The clock starts on the first keystroke and stops exactly at the limit, however late the last tick arrives.
- A test also ends when the whole text is typed, mistakes included, so nobody gets stuck at the end.

## Scores

- WPM: correct characters left in the input / 5, per minute.
- Raw WPM: every typed character / 5, per minute.
- Accuracy: share of typed characters that were right the first time. Corrected mistakes still count against it.
- Consistency: how even the characters per second are, from 0 to 100. Empty for tests under two seconds.

## Consequences

Heatmaps, slowest keys and ghost races can be built from the log later. Keystroke logs aren't saved yet, so those features must first decide what to store.
