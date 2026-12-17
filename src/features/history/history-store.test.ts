import { beforeEach, describe, expect, it } from "vitest";
import type { Metrics } from "@/engine";
import {
  clearEntries,
  deleteEntry,
  MAX_ENTRIES,
  parseHistory,
  recordResult,
  useHistory,
} from "./history-store";

const metrics = (wpm: number): Metrics => ({
  wpm,
  rawWpm: wpm,
  accuracy: 95,
  consistency: 80,
  errors: 0,
  mistakes: 2,
  correctWords: 10,
  elapsedMs: 30_000,
});
const easy30 = { content: "prose-easy", duration: 30 } as const;
const hard30 = { content: "prose-hard", duration: 30 } as const;
const done = { completed: true };

beforeEach(() => useHistory.setState(useHistory.getInitialState(), true));

describe("recordResult", () => {
  it("tracks a separate best for each kind of test", () => {
    expect(recordResult(metrics(50), easy30, done)).toEqual({
      isNewBest: true,
      previousBest: null,
    });
    expect(recordResult(metrics(40), hard30, done).isNewBest).toBe(true);
    expect(recordResult(metrics(45), easy30, done)).toEqual({
      isNewBest: false,
      previousBest: 50,
    });
  });

  it("does not count a stopped or empty test as a best", () => {
    expect(recordResult(metrics(200), easy30, { completed: false }).isNewBest).toBe(false);
    expect(recordResult(metrics(0), easy30, done).isNewBest).toBe(false);
    expect(useHistory.getState().bests).toEqual({});
  });

  it("counts bests in a row and resets on a miss", () => {
    recordResult(metrics(50), easy30, done);
    recordResult(metrics(60), easy30, done);
    expect(useHistory.getState().streak).toBe(2);
    recordResult(metrics(10), easy30, done);
    expect(useHistory.getState().streak).toBe(0);
  });

  it("keeps the newest entries first, up to the limit", () => {
    for (let i = 1; i <= MAX_ENTRIES + 5; i++) recordResult(metrics(i), easy30, done);
    const { entries } = useHistory.getState();
    expect(entries).toHaveLength(MAX_ENTRIES);
    expect(entries[0].wpm).toBe(MAX_ENTRIES + 5);
  });

  it("keeps bests when entries are deleted or cleared", () => {
    recordResult(metrics(50), easy30, done);
    deleteEntry(useHistory.getState().entries[0].id);
    expect(useHistory.getState().entries).toEqual([]);
    recordResult(metrics(40), easy30, done);
    clearEntries();
    expect(useHistory.getState().bests).toEqual({ "prose-easy-30": 50 });
  });
});

describe("parseHistory", () => {
  it("round-trips saved history and drops damaged entries", () => {
    recordResult(metrics(50), easy30, done);
    const saved = JSON.parse(JSON.stringify(useHistory.getState()));
    expect(parseHistory(saved)).toEqual(saved);
    const damaged = {
      entries: [...saved.entries, { id: "x" }, null, { ...saved.entries[0], date: "nope" }],
      bests: { "prose-easy-30": 50, "prose-hard-30": "fast" },
    };
    expect(parseHistory(damaged)).toEqual({
      entries: saved.entries,
      bests: { "prose-easy-30": 50 },
      paces: {},
      streak: 0,
    });
  });
});
