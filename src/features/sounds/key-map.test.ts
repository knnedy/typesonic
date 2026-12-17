import { describe, expect, it } from "vitest";
import { getKeySound } from "./key-map";

describe("getKeySound", () => {
  it("uses a different recording for each keyboard row", () => {
    const rows = ["Digit5", "KeyT", "KeyG", "KeyB", "ControlLeft"];
    expect(rows.map((code) => getKeySound(code)?.press)).toEqual([
      "press-r0",
      "press-r1",
      "press-r2",
      "press-r3",
      "press-r4",
    ]);
  });

  it("gives the big keys their own sounds", () => {
    expect(getKeySound("Space")).toMatchObject({
      press: "press-space",
      release: "release-space",
    });
    expect(getKeySound("Enter")?.press).toBe("press-enter");
    expect(getKeySound("Backspace")?.release).toBe("release-backspace");
  });

  it("places keys from left to right", () => {
    const pans = ["KeyA", "KeyG", "KeyL"].map((code) => getKeySound(code)!.pan);
    expect(pans[0]).toBeLessThan(pans[1]);
    expect(pans[1]).toBeLessThan(pans[2]);
    expect(Math.max(...pans.map(Math.abs))).toBeLessThanOrEqual(0.4);
  });

  it("is silent for keys a typing keyboard does not have", () => {
    expect(getKeySound("")).toBeNull();
    expect(getKeySound("AudioVolumeUp")).toBeNull();
  });
});
