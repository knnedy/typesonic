import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DIFFICULTIES, LANGUAGES } from "./choices";
import manifest from "./manifest.json";
import words from "./words.json";

type Chunk = { sources: Record<string, string>[]; passages: [string, number][] };

const read = (set: string): Chunk[] =>
  readdirSync(`public/content/${set}`).map((file) =>
    JSON.parse(readFileSync(`public/content/${set}/${file}`, "utf8"))
  );
const prose = Object.keys(DIFFICULTIES).map((name) => `prose-${name}`);
const code = Object.keys(LANGUAGES).map((name) => `code-${name}`);
const average = (numbers: number[]) =>
  numbers.reduce((sum, n) => sum + n, 0) / numbers.length;

describe.each([...prose, "quotes", ...code])("%s", (set) => {
  const chunks = read(set);
  const texts = chunks.flatMap(({ passages }) => passages.map(([text]) => text));

  it("matches the manifest and has enough different texts", () => {
    expect(chunks).toHaveLength((manifest.chunks as Record<string, number>)[set]);
    expect(chunks.every((c) => c.passages.length === manifest.chunkSize)).toBe(true);
    expect(new Set(texts).size).toBe(texts.length);
    expect(texts.length).toBeGreaterThanOrEqual(prose.includes(set) ? 1000 : 250);
  });

  it("can be typed on a standard keyboard", () => {
    const bad = texts.filter(
      (text) =>
        !/^[\x20-\x7e\n]+$/.test(text) || / \n/.test(text) || text !== text.trim()
    );
    expect(bad).toEqual([]);
  });

  it("names a source for every text", () => {
    for (const { sources, passages } of chunks) {
      for (const [, source] of passages) {
        expect(Object.keys(sources[source]).sort()).toEqual(["by", "license", "title", "url"]);
      }
    }
  });
});

it("prose gets harder to type with each level", () => {
  const [easy, medium, hard] = prose.map((set) => {
    const texts = read(set).flatMap(({ passages }) => passages.map(([text]) => text));
    return {
      wordLength: average(texts.map((t) => t.replace(/[^a-z ]/gi, "").length / t.split(" ").length)),
      special: average(texts.map((t) => t.replace(/[a-z ]/g, "").length / t.length)),
      digits: texts.filter((t) => /\d/.test(t)).length / texts.length,
    };
  });
  expect(easy.wordLength).toBeLessThan(medium.wordLength);
  expect(medium.wordLength).toBeLessThan(hard.wordLength);
  expect(easy.special).toBeLessThan(medium.special);
  expect(medium.special).toBeLessThan(hard.special);
  expect(easy.digits).toBe(0);
  expect(hard.digits).toBeGreaterThan(0.4);
});

it("has 1,000 plain common words", () => {
  expect(new Set(words).size).toBe(1000);
  expect(words.every((word) => /^[a-z]+$/.test(word))).toBe(true);
});

/** What each language's keyboard types beyond plain ASCII. */
const LETTERS = {
  es: "áéíóúüñÁÉÍÓÚÜÑ¿¡",
  fr: "àâçéèêëîïôùûüÿÀÂÇÉÈÊËÎÏÔÙÛÜŸ",
  de: "äöüßÄÖÜ",
  sw: "",
};

describe.each(Object.entries(LETTERS))("texts in %s", (language, letters) => {
  const typeable = new RegExp(`^[\\x20-\\x7e${letters}]+$`);
  const sets = [...prose.map((set) => `${set}-${language}`), `quotes-${language}`];

  it.each(sets)("%s has enough texts a keyboard for it can type", (set) => {
    const chunks = read(set);
    const texts = chunks.flatMap(({ passages }) => passages.map(([text]) => text));
    expect(chunks).toHaveLength((manifest.chunks as Record<string, number>)[set]);
    expect(new Set(texts).size).toBe(texts.length);
    expect(texts.length).toBeGreaterThanOrEqual(set.startsWith("prose") ? 250 : 200);
    expect(texts.filter((text) => !typeable.test(text) || text !== text.trim())).toEqual([]);
  });

  it("has 1,000 different common words", () => {
    const list: string[] = JSON.parse(
      readFileSync(`public/content/words-${language}.json`, "utf8")
    );
    expect(new Set(list.map((word) => word.toLowerCase())).size).toBe(1000);
    expect(list.every((word) => typeable.test(word) && !word.includes(" "))).toBe(true);
  });
});
