import { describe, expect, it } from "vitest";
import { getMetrics } from "./metrics";
import { createSession, finish, type } from "./session";

/** Types one character per step, then ends the test. */
function typeAll(text: string, inputs: string[], stepMs: number, endMs: number) {
  let session = createSession({ text, durationMs: 120_000 });
  inputs.forEach((input, i) => (session = type(session, input, i * stepMs)));
  return finish(session, endMs);
}

const prefixes = (s: string) => [...s].map((_, i) => s.slice(0, i + 1));

describe("getMetrics", () => {
  it("counts five correct characters as one word", () => {
    const text = "a".repeat(50);
    const m = getMetrics(typeAll(text + "b", prefixes(text), 100, 60_000));
    expect(m.wpm).toBe(10);
    expect(m.rawWpm).toBe(10);
    expect(m.accuracy).toBe(100);
  });

  it("leaves wrong characters out of net WPM but not raw WPM", () => {
    const m = getMetrics(typeAll("aaaaaaaaaaz", prefixes("aaaaabbbbb"), 100, 60_000));
    expect(m.wpm).toBe(1);
    expect(m.rawWpm).toBe(2);
    expect(m.errors).toBe(5);
    expect(m.accuracy).toBe(50);
  });

  it("still counts a corrected mistake against accuracy", () => {
    const m = getMetrics(typeAll("cats", ["c", "cx", "c", "ca", "cat"], 100, 60_000));
    expect(m.errors).toBe(0);
    expect(m.mistakes).toBe(1);
    expect(m.accuracy).toBe(75);
  });

  it("counts only words typed fully and correctly", () => {
    const m = getMetrics(typeAll("the cat sat", prefixes("the cxt s"), 100, 60_000));
    expect(m.correctWords).toBe(1);
  });

  it("counts the last word once it is complete", () => {
    const m = getMetrics(typeAll("the cat", prefixes("the cat"), 100, 60_000));
    expect(m.correctWords).toBe(2);
  });

  it("returns zeros for an untouched or instant test", () => {
    const untouched = getMetrics(createSession({ text: "abc", durationMs: 1_000 }));
    expect(untouched).toMatchObject({ wpm: 0, rawWpm: 0, accuracy: 0 });
    const instant = getMetrics(finish(type(createSession({ text: "abc", durationMs: 1_000 }), "a", 0), 0));
    expect(instant.wpm).toBe(0);
  });

  it("scores a steady rhythm above an uneven one", () => {
    const text = "a".repeat(40);
    const steady = typeAll(text + "b", prefixes(text), 250, 10_000);
    let bursty = createSession({ text: text + "b", durationMs: 120_000 });
    prefixes(text).forEach((input, i) => {
      bursty = type(bursty, input, Math.floor(i / 10) * 2_500);
    });
    expect(getMetrics(steady).consistency).toBe(100);
    expect(getMetrics(finish(bursty, 10_000)).consistency).toBeLessThan(50);
  });

  it("has no consistency score for tests under two seconds", () => {
    expect(getMetrics(typeAll("abcd", prefixes("abc"), 100, 1_500)).consistency).toBeNull();
  });

  it("can measure a running test", () => {
    const session = type(createSession({ text: "aaaaaaaaaaa", durationMs: 60_000 }), "aaaaa", 0);
    expect(getMetrics(session, 30_000).wpm).toBe(2);
  });
});
