import { expect, it } from "vitest";
import type { HistoryEntry } from "./history-store";
import { filterEntries, movingAverage, summarize } from "./summary";

const entry = (wpm: number, extra: Partial<HistoryEntry> = {}): HistoryEntry => ({
  id: String(wpm),
  date: "2026-12-18T10:00:00.000Z",
  content: "words",
  duration: 30,
  wpm,
  rawWpm: wpm,
  accuracy: 90,
  consistency: 80,
  errors: 0,
  mistakes: 0,
  correctWords: 10,
  elapsedMs: 30_000,
  ...extra,
});

it("averages the last ten full tests and ignores stopped ones", () => {
  const entries = [
    entry(200, { elapsedMs: 3_000 }),
    ...Array.from({ length: 10 }, () => entry(50)),
    entry(90),
  ];
  expect(summarize(entries)).toEqual({
    tests: 12,
    minutes: 5.55,
    best: 90,
    wpm: 50,
    accuracy: 90,
  });
});

it("has no averages without full tests", () => {
  expect(summarize([])).toMatchObject({ tests: 0, best: null, wpm: null });
  expect(summarize([entry(50, { elapsedMs: 100 })]).best).toBeNull();
});

it("filters by content and length together", () => {
  const entries = [entry(1), entry(2, { duration: 60 }), entry(3, { content: "code-go" })];
  const ids = (content: string | null, duration: number | null) =>
    filterEntries(entries, { content, duration }).map((e) => e.wpm);
  expect(ids(null, null)).toEqual([1, 2, 3]);
  expect(ids("words", null)).toEqual([1, 2]);
  expect(ids("words", 60)).toEqual([2]);
});

it("smooths with the values so far", () => {
  expect(movingAverage([10, 20, 30, 40], 2)).toEqual([10, 15, 25, 35]);
});
