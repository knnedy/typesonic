import { describe, expect, it } from "vitest";
import { keyboardRows, remapKey } from "./layouts";

const press = (code: string, shift = false, caps = false) => ({
  code,
  shiftKey: shift,
  getModifierState: (name: string) => name === "CapsLock" && caps,
});

const CODES: Record<string, string> = {
  ";": "Semicolon",
  "'": "Quote",
  ",": "Comma",
  ".": "Period",
  "/": "Slash",
  "[": "BracketLeft",
  "]": "BracketRight",
  "-": "Minus",
  "=": "Equal",
};
const codeOf = (key: string) => CODES[key] ?? `Key${key.toUpperCase()}`;
const row = (layout: Parameters<typeof remapKey>[0], keys: string) =>
  keys
    .split("")
    .map((key) => remapKey(layout, press(codeOf(key))))
    .join("");

describe("remapKey", () => {
  it("leaves the standard layout to the system", () => {
    expect(remapKey("standard", press("KeyQ"))).toBeNull();
  });

  it.each([
    ["dvorak", "',.pyfgcrl/=", "aoeuidhtns-", ";qjkxbmwvz"],
    ["colemak", "qwfpgjluy;[]", "arstdhneio'", "zxcvbkm,./"],
    ["workman", "qdrwbjfup;[]", "ashtgyneoi'", "zxmcvkl,./"],
  ] as const)("maps every letter row of %s", (layout, top, home, bottom) => {
    expect(row(layout, "qwertyuiop[]")).toBe(top);
    expect(row(layout, "asdfghjkl;'")).toBe(home);
    expect(row(layout, "zxcvbnm,./")).toBe(bottom);
  });

  it("can type every character of a US keyboard in every layout", () => {
    const codes = [
      ..."qwertyuiopasdfghjklzxcvbnm[];',./-=".split("").map(codeOf),
      ..."1234567890".split("").map((digit) => `Digit${digit}`),
      "Backquote",
      "Backslash",
    ];
    for (const layout of ["dvorak", "colemak", "workman"] as const) {
      const typed = new Set(
        codes.flatMap((code) => [
          remapKey(layout, press(code)),
          remapKey(layout, press(code, true)),
        ])
      );
      expect(typed.size).toBe(94);
      expect(typed.has(null)).toBe(false);
    }
  });

  it("handles shift and caps lock", () => {
    expect(remapKey("dvorak", press("KeyS", true))).toBe("O");
    expect(remapKey("dvorak", press("KeyQ", true))).toBe('"');
    expect(remapKey("dvorak", press("KeyS", false, true))).toBe("O");
    expect(remapKey("dvorak", press("KeyS", true, true))).toBe("o");
    expect(remapKey("dvorak", press("KeyQ", false, true))).toBe("'");
  });

  it("ignores keys that don't type, and unknown keys", () => {
    for (const code of ["Space", "Enter", "Backspace", "ShiftLeft", ""]) {
      expect(remapKey("colemak", press(code))).toBeNull();
    }
  });
});

it("lists the keys to draw, with their Shift characters", () => {
  const rows = keyboardRows("dvorak");
  expect(rows.map((keys) => keys.length)).toEqual([13, 13, 11, 10]);
  expect(rows[0][1]).toEqual(["1", "!"]);
  expect(rows[2][0]).toEqual(["a", "A"]);
});
