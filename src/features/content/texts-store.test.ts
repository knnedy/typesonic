import { beforeEach, describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS } from "@/features/settings/settings-store";
import { openDeck } from "./deck";
import {
  deleteText,
  MAX_LENGTH,
  MAX_TEXTS,
  mergeTexts,
  parseTexts,
  saveText,
  splitText,
  tidyText,
  useTexts,
} from "./texts-store";

const texts = () => useTexts.getState().texts;
const sentences = (count: number) =>
  Array.from({ length: count }, (_, i) => `This is sentence number ${i}.`).join(" ");

beforeEach(() => useTexts.setState({ texts: [] }));

it("makes pasted text typeable but keeps lines and accents", () => {
  expect(
    tidyText("\ufeff \u201cCaf\u00e9\u201d\u2014it\u2019s\u00a0good\u2026 \ud83d\ude00\u2764\ufe0f  \r\n\tnext\r\n\r\n\r\n\r\nlast\u200b ")
  ).toBe('"Caf\u00e9" - it\'s good...\n  next\n\nlast');
  expect(tidyText(" \n\ud83d\ude00")).toBe("");
  expect(tidyText("1 + 2 = 3 # ok")).toBe("1 + 2 = 3 # ok");
});

it("splits into pieces that add up to the text", () => {
  for (const text of [
    "short",
    sentences(60),
    "one line\n    indented\n\nend\n".repeat(40).trim(),
    "x".repeat(3000),
    "word ".repeat(500).trim(),
  ]) {
    const pieces = splitText(text);
    expect(pieces.join("").trimEnd()).toBe(text);
    expect(pieces.join("")).toMatch(/\S[ \n]$/);
    if (text.length > 400 && text.includes(" ")) {
      expect(Math.max(...pieces.map((p) => p.length))).toBeLessThan(420);
    }
  }
  expect(splitText("")).toEqual([]);
});

it("saves, edits and deletes", () => {
  const id = saveText({ title: "", text: "Hello there" });
  useTexts.setState({ texts: [{ ...texts()[0], position: 3 }] });
  saveText({ title: "Greeting", text: "Hello there" }, id);
  expect(texts()).toEqual([{ id, title: "Greeting", text: "Hello there", position: 3 }]);
  saveText({ title: "Greeting", text: "Something else" }, id);
  expect(texts()[0].position).toBe(0);
  deleteText(id);
  expect(texts()).toEqual([]);
});

it("drops damaged and oversized saved data", () => {
  const good = { id: "a1", title: "A", text: "abc", position: 2 };
  expect(
    parseTexts({
      texts: [good, { ...good, id: "b-2" }, { ...good, id: "c", text: 5 }, null, { ...good, id: "d", position: -1 }],
    })
  ).toEqual({ texts: [good, { ...good, id: "d", position: 0 }] });
  expect(parseTexts({ texts: [{ ...good, text: "a".repeat(60_000) }] })!.texts[0].text).toHaveLength(MAX_LENGTH);
  expect(parseTexts([])).toBeNull();
});

it("merges without replacing or going over the limit", () => {
  const make = (id: string) => ({ id, title: id, text: id, position: 0 });
  useTexts.setState({ texts: [make("a")] });
  mergeTexts([{ ...make("a"), title: "other" }, ...Array.from({ length: 30 }, (_, i) => make(`t${i}`))]);
  expect(texts()).toHaveLength(MAX_TEXTS);
  expect(texts()[0].title).toBe("a");
});

describe("typing a text", () => {
  const open = (textId: string) => openDeck({ ...DEFAULT_SETTINGS, mode: "custom", textId });

  it("goes on at the piece where typing stopped, and wraps around", () => {
    const text = sentences(30);
    const id = saveText({ title: "", text });
    const pieces = splitText(text);
    const first = open(id);
    const dealt = [first.next()!.text, first.next()!.text, first.next()!.text];
    expect(dealt).toEqual(pieces.slice(0, 3));
    first.stoppedAt!(pieces[0].length + pieces[1].length + 5);
    const second = open(id);
    expect(second.next()!.text).toBe(pieces[2]);

    second.stoppedAt!(3);
    expect(open(id).next()!.text).toBe(pieces[2]);
    const third = open(id);
    for (let i = 2; i < pieces.length; i++) third.next();
    expect(third.next()!.text).toBe(pieces[0]);
  });

  it("has nothing to deal when the text is gone", () => {
    expect(open("gone").next()).toBeNull();
  });
});
