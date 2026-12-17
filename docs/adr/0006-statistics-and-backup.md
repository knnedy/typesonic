# 6. Statistics and backup

Date: 2026-12-18. Status: accepted.

## Decision

- The speed chart is calculated from the keystroke log when a test ends. The log itself is not saved, because 500 of them would not fit in localStorage.
- Per-key totals are saved as four numbers per character (typed, missed, timed, milliseconds). Past 1,000 presses the old ones fade, so they show current skill.
- Tests stopped early stay in the list but don't count in averages, charts or personal bests.
- Loading a backup adds to what is there. Results are matched by id, the higher personal best wins, and loading the same file twice changes nothing.
- The charts are one small SVG component, `src/components/line-chart.tsx`, instead of a chart library.

## Consequences

Ghost races save one number per second for each personal best (`paces`), not the log. Bests set before ghost races existed have no pace, so there is nothing to race until they are beaten. A full history takes less than 300 kB.
