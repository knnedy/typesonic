import { describe, expect, it } from "vitest";
import { getMetrics } from "./metrics";
import { createSession, finish, type } from "./session";
import { getKeyStats, getPace, getTimeline, ghostIndex } from "./timeline";

/** Types each value at the given time. */
const run = (text: string, steps: [at: number, value: string][], end: number) =>
  finish(
    steps.reduce(
      (session, [at, value]) => type(session, value, at),
      createSession({ text, durationMs: 60_000 })
    ),
    end
  );

describe("getTimeline", () => {
  it("has a point per second and ends on the final result", () => {
    const steps = Array.from({ length: 20 }, (_, i): [number, string] => [
      i * 200,
      "a".repeat(i + 1),
    ]);
    const session = run("a".repeat(50), steps, 4500);
    const timeline = getTimeline(session);
    expect(timeline.map((p) => p.at)).toEqual([1, 2, 3, 4, 4.5]);
    expect(timeline[0]).toMatchObject({ wpm: 72, rawWpm: 72 });
    expect(timeline.at(-1)?.wpm).toBe(getMetrics(session).wpm);
  });

  it("counts mistakes when they happen and removes corrected ones from the speed", () => {
    const session = run(
      "abcd",
      [
        [0, "a"],
        [500, "ax"],
        [1500, "a"],
        [1600, "ab"],
      ],
      2000
    );
    const timeline = getTimeline(session);
    expect(timeline.map((p) => p.mistakes)).toEqual([1, 0]);
    expect(timeline.at(-1)?.wpm).toBe(12);
  });

  it("shows raw speed falling during a pause", () => {
    const session = run("abcdefgh", [[0, "a"], [100, "ab"], [200, "abc"]], 8000);
    const raw = getTimeline(session).map((p) => p.rawWpm);
    expect(raw[0]).toBeGreaterThan(0);
    expect(raw.at(-1)).toBe(0);
  });

  it("is empty for a test with no time", () => {
    expect(getTimeline(run("ab", [[0, "a"]], 0))).toEqual([]);
  });
});

describe("getKeyStats", () => {
  it("counts misses under the key that was expected", () => {
    const stats = getKeyStats(run("ab", [[0, "x"], [100, ""], [300, "a"]], 400));
    expect(stats).toEqual({ a: [2, 1, 0, 0] });
  });

  it("times keys after a correct key, but not after a break", () => {
    const stats = getKeyStats(
      run("abcd", [[0, "a"], [150, "ab"], [5000, "abc"], [5100, "abcd"]], 5100)
    );
    expect(stats).toEqual({
      a: [1, 0, 0, 0],
      b: [1, 0, 1, 150],
      c: [1, 0, 0, 0],
      d: [1, 0, 1, 100],
    });
  });
});

describe("ghost", () => {
  it("records the pace of a run", () => {
    const steps = Array.from({ length: 15 }, (_, i): [number, string] => [
      i * 200,
      "a".repeat(i + 1),
    ]);
    expect(getPace(getTimeline(run("a".repeat(50), steps, 3000)))).toEqual([6, 11, 15]);
  });

  it("moves between the recorded seconds and stops at the end", () => {
    const text = "a".repeat(50);
    const at = (ms: number) => ghostIndex([10, 20, 24], text, ms);
    expect([0, 500, 1000, 1500, 2500, 3000, 9000].map(at)).toEqual([0, 5, 10, 15, 22, 24, 24]);
    expect(ghostIndex([100], text, 1000)).toBe(50);
  });

  it("skips indentation, which is never typed", () => {
    expect(ghostIndex([3], "ab\n    cd", 1000)).toBe(7);
  });
});
