import { describe, expect, it } from "vitest";
import { advance, createSession, finish, secondsLeft, type } from "./session";

const start = (text = "the cat", durationMs = 30_000) =>
  createSession({ text, durationMs });

describe("starting", () => {
  it("is ready, with the full time left, until the first keystroke", () => {
    const session = start();
    expect(session.status).toBe("ready");
    expect(secondsLeft(session, 999_999)).toBe(30);
  });

  it("starts the clock on the first keystroke", () => {
    const session = type(start(), "t", 5_000);
    expect(session.status).toBe("running");
    expect(secondsLeft(session, 5_000)).toBe(30);
    expect(secondsLeft(session, 6_500)).toBe(29);
  });

  it("does not start when the input is still empty", () => {
    expect(type(start(), "", 10).status).toBe("ready");
  });
});

describe("typing", () => {
  it("records each character with its time since the start", () => {
    let session = type(start(), "t", 1_000);
    session = type(session, "tx", 1_200);
    expect(session.keystrokes).toEqual([
      { at: 0, kind: "insert", index: 0, char: "t", correct: true },
      { at: 200, kind: "insert", index: 1, char: "x", correct: false },
    ]);
  });

  it("records backspaces, one per removed character", () => {
    let session = type(start(), "the", 0);
    session = type(session, "t", 100);
    expect(session.input).toBe("t");
    expect(session.keystrokes.slice(3)).toEqual([
      { at: 100, kind: "delete", index: 2 },
      { at: 100, kind: "delete", index: 1 },
    ]);
  });

  it("handles a replacement in the middle, as autocorrect does", () => {
    let session = type(start(), "teh", 0);
    session = type(session, "the", 50);
    expect(session.input).toBe("the");
    expect(session.keystrokes.filter((k) => k.kind === "delete")).toHaveLength(2);
  });

  it("accepts Windows line endings", () => {
    expect(type(start("a\nb c"), "a\r\nb", 0).input).toBe("a\nb");
  });

  it("returns the same session when nothing changed", () => {
    const session = type(start(), "t", 0);
    expect(type(session, "t", 100)).toBe(session);
  });

  it("does not mutate the previous session", () => {
    const before = type(start(), "t", 0);
    type(before, "th", 100);
    expect(before.input).toBe("t");
    expect(before.keystrokes).toHaveLength(1);
  });
});

describe("finishing", () => {
  it("finishes when the whole text is typed, mistakes included", () => {
    const session = type(type(start("cat"), "c", 0), "cst", 2_000);
    expect(session.status).toBe("finished");
    expect(session.elapsedMs).toBe(2_000);
  });

  it("ignores characters past the end of the text", () => {
    expect(type(start("cat"), "cats!", 0).input).toBe("cat");
  });

  it("finishes exactly at the time limit, however late the tick", () => {
    const session = advance(type(start(), "t", 0), 47_000);
    expect(session.status).toBe("finished");
    expect(session.elapsedMs).toBe(30_000);
  });

  it("ignores typing that arrives after the time limit", () => {
    const session = type(type(start(), "t", 0), "th", 30_001);
    expect(session.status).toBe("finished");
    expect(session.input).toBe("t");
  });

  it("stays unchanged by ticks while time remains", () => {
    const session = type(start(), "t", 0);
    expect(advance(session, 29_999)).toBe(session);
  });

  it("can be ended early", () => {
    const session = finish(type(start(), "t", 0), 4_000);
    expect(session.status).toBe("finished");
    expect(session.elapsedMs).toBe(4_000);
  });

  it("does not change after it finishes", () => {
    const session = finish(type(start(), "t", 0), 4_000);
    expect(type(session, "th", 5_000)).toBe(session);
    expect(advance(session, 99_000)).toBe(session);
    expect(finish(session, 99_000)).toBe(session);
    expect(secondsLeft(session, 99_000)).toBe(26);
  });
});

it("accepts the curly quotes and hard spaces phones insert", () => {
  const text = `"it's" ok`;
  const ready = createSession({ text, durationMs: 1000 });
  const done = type(ready, "\u201cit\u2019s\u201d\u00a0ok", 0);
  expect(done.input).toBe(text);
  expect(done.status).toBe("finished");
});
