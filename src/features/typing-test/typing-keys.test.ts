import { expect, it } from "vitest";
import { startsTyping } from "./typing-keys";

const key = (key: string, extra = {}) => ({
  key,
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  isComposing: false,
  ...extra,
});

it("types printable keys", () => {
  expect(startsTyping(key("a"), false)).toBe(true);
  expect(startsTyping(key("?"), true)).toBe(true);
  expect(startsTyping(key(" "), false)).toBe(true);
});

it("leaves navigation, shortcuts and IME input alone", () => {
  for (const name of ["Tab", "Enter", "Escape", "ArrowDown", "Shift"]) {
    expect(startsTyping(key(name), false)).toBe(false);
  }
  expect(startsTyping(key("r", { ctrlKey: true }), false)).toBe(false);
  expect(startsTyping(key("r", { metaKey: true }), false)).toBe(false);
  expect(startsTyping(key("a", { isComposing: true }), false)).toBe(false);
});

it("lets space press a focused button", () => {
  expect(startsTyping(key(" "), true)).toBe(false);
});
