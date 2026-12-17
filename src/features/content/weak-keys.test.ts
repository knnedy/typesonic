import { describe, expect, it } from "vitest";
import type { KeyStats } from "@/engine";
import { makePractice } from "./common-words";
import { findWeakKeys, summarizeKey } from "./weak-keys";

const even = (letters: string): KeyStats =>
  Object.fromEntries(
    letters.split("").map((letter) => [letter, [100, 0, 100, 15_000]])
  );

describe("findWeakKeys", () => {
  it("ranks slow and often missed letters first", () => {
    const stats = even("abcdefghijklm");
    stats.c = [100, 0, 100, 40_000];
    stats.d = [100, 15, 80, 12_000];
    expect(findWeakKeys(stats)?.slice(0, 2)).toEqual(["c", "d"]);
    expect(findWeakKeys(stats)).toHaveLength(5);
  });

  it("needs enough letters with enough presses", () => {
    expect(findWeakKeys({})).toBeNull();
    expect(findWeakKeys(even("abc"))).toBeNull();
    const stats = even("abcdefghijk");
    stats.z = [2, 2, 1, 1900];
    expect(findWeakKeys(stats)).not.toContain("z");
  });

  it("counts capitals with their letter", () => {
    expect(summarizeKey({ a: [10, 1, 8, 800], A: [10, 3, 2, 700] }, ["a", "A"])).toEqual({
      typed: 20,
      accuracy: 80,
      ms: 150,
    });
    expect(summarizeKey({}, ["a", "A"])).toBeNull();
  });
});

describe("makePractice", () => {
  it("uses the weak letters far more than usual, rare ones included", () => {
    const share = (text: string, letter: string) =>
      text.split(" ").filter((word) => word.includes(letter)).length / 2000;
    const plain = makePractice(2000, []);
    const practice = makePractice(2000, ["v", "k"]);
    for (const letter of ["v", "k"]) {
      expect(share(practice, letter)).toBeGreaterThan(0.35);
      expect(share(practice, letter)).toBeGreaterThan(2 * share(plain, letter));
    }
  });

  it("never repeats a word in a row", () => {
    const words = makePractice(3000, ["v"]).split(" ");
    expect(words.some((word, i) => word === words[i + 1])).toBe(false);
  });
});
