import type { HistoryEntry } from "./history-store";

/** Tests stopped early are kept, but don't count in averages or charts. */
export const ranToTheEnd = (entry: HistoryEntry) =>
  entry.elapsedMs >= entry.duration * 1000;

export type Filter = { content: string | null; duration: number | null };

export function filterEntries(entries: HistoryEntry[], filter: Filter) {
  return entries.filter(
    (entry) =>
      (filter.content === null || entry.content === filter.content) &&
      (filter.duration === null || entry.duration === filter.duration)
  );
}

export type Summary = {
  tests: number;
  minutes: number;
  best: number | null;
  /** Averages of the last 10 full tests. */
  wpm: number | null;
  accuracy: number | null;
};

/** Expects the newest entry first, as the store keeps them. */
export function summarize(entries: HistoryEntry[]): Summary {
  const full = entries.filter(ranToTheEnd);
  const recent = full.slice(0, 10);
  return {
    tests: entries.length,
    minutes: entries.reduce((sum, e) => sum + e.elapsedMs, 0) / 60_000,
    best: full.length ? Math.max(...full.map((e) => e.wpm)) : null,
    wpm: average(recent.map((e) => e.wpm)),
    accuracy: average(recent.map((e) => e.accuracy)),
  };
}

/** For each value, the average of it and up to `size - 1` values before it. */
export function movingAverage(values: number[], size: number): number[] {
  return values.map(
    (_, i) => average(values.slice(Math.max(i - size + 1, 0), i + 1))!
  );
}

function average(values: number[]): number | null {
  return values.length
    ? values.reduce((sum, n) => sum + n, 0) / values.length
    : null;
}
