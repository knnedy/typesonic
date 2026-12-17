import { describe, expect, it } from "vitest";
import { DIFFICULTIES, pickText, TEXTS } from "./texts";

describe("texts", () => {
  it.each(DIFFICULTIES)("%s texts can be typed on a standard keyboard", (difficulty) => {
    expect(TEXTS[difficulty].length).toBeGreaterThan(1);
    for (const text of TEXTS[difficulty]) {
      expect(text).toMatch(/^[\x20-\x7e\n]+$/);
      expect(text).not.toMatch(/ \n/);
      expect(text).toBe(text.trim());
    }
  });

  it("picks by the given random source", () => {
    expect(pickText("easy", { random: () => 0 })).toBe(TEXTS.easy[0]);
    expect(pickText("easy", { random: () => 0.999999 })).toBe(TEXTS.easy.at(-1));
  });

  it("does not repeat the previous text", () => {
    const previous = TEXTS.easy[0];
    expect(pickText("easy", { random: () => 0, previous })).toBe(TEXTS.easy[1]);
  });
});
