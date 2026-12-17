import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS, parseSettings } from "./settings-store";

describe("parseSettings", () => {
  it("accepts saved settings", () => {
    const saved = { ...DEFAULT_SETTINGS, duration: 60, theme: "vaporwave" };
    expect(parseSettings(saved)).toEqual(saved);
  });

  it("replaces only the invalid fields", () => {
    expect(
      parseSettings({
        duration: 7,
        theme: "gone",
        volume: 900,
        soundPack: "kazoo",
        focusMode: true,
        extra: 1,
      })
    ).toEqual({ ...DEFAULT_SETTINGS, focusMode: true });
  });

  it("rejects anything that is not an object", () => {
    expect(parseSettings([])).toBeNull();
    expect(parseSettings("x")).toBeNull();
  });
});
