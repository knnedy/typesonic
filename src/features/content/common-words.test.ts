import { describe, expect, it } from "vitest";
import { makeWords } from "./common-words";

const plain = { punctuation: false, numbers: false };

describe("makeWords", () => {
  it("gives the requested number of plain words", () => {
    const text = makeWords(500, plain);
    expect(text.split(" ")).toHaveLength(500);
    expect(text).toMatch(/^[a-z ]+$/);
  });

  it("is different every time and never repeats a word in a row", () => {
    expect(makeWords(50, plain)).not.toBe(makeWords(50, plain));
    const words = makeWords(5000, plain).split(" ");
    expect(words.some((word, i) => word === words[i + 1])).toBe(false);
  });

  it("adds sentences when punctuation is on", () => {
    const text = makeWords(300, { punctuation: true, numbers: false });
    expect(text).toMatch(/^"?\(?[A-Z]/);
    expect(text).toMatch(/[.?!]$/);
    expect(text).toMatch(/, /);
    for (const [, next] of text.matchAll(/[.?!] ["(]?(\w)/g)) {
      expect(next).toMatch(/[A-Z]/);
    }
  });

  it("makes sentences of at least four words", () => {
    const text = makeWords(400, { punctuation: true, numbers: false });
    const lengths = text.split(/(?<=[.?!]) /).map((s) => s.split(" ").length);
    expect(Math.min(...lengths)).toBeGreaterThanOrEqual(4);
  });

  it("mixes in numbers when they are on", () => {
    const numbers = makeWords(1000, { punctuation: false, numbers: true }).match(/\b\d{1,4}\b/g);
    expect(numbers!.length).toBeGreaterThan(50);
    expect(numbers!.length).toBeLessThan(250);
  });
});

it("opens Spanish questions and exclamations with their own marks", () => {
  let seed = 7;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const text = makeWords(400, {
    punctuation: true,
    numbers: false,
    words: ["casa", "perro", "agua"],
    opensQuestions: true,
    random,
  });
  const sentences = text.match(/[^.?!]+[.?!]/g) ?? [];
  expect(sentences.some((s) => s.endsWith("?"))).toBe(true);
  for (const sentence of sentences) {
    const end = sentence.at(-1);
    if (end === "?") expect(sentence.trim()).toMatch(/^¿/);
    if (end === "!") expect(sentence.trim()).toMatch(/^¡/);
    if (end === ".") expect(sentence.trim()).not.toMatch(/^[¿¡]/);
  }
});
