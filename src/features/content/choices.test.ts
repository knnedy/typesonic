import { expect, it } from "vitest";
import { contentKey, contentLabel, type ContentChoice } from "./choices";

const choice: ContentChoice = {
  mode: "words",
  difficulty: "easy",
  language: "go",
  textLanguage: "en",
  punctuation: false,
  numbers: false,
  textId: null,
};

it("names each kind of content by the options that matter to it", () => {
  expect(contentKey(choice)).toBe("words");
  expect(contentKey({ ...choice, punctuation: true, numbers: true })).toBe(
    "words-punctuation-numbers"
  );
  expect(contentKey({ ...choice, mode: "prose", numbers: true })).toBe("prose-easy");
  expect(contentKey({ ...choice, mode: "code" })).toBe("code-go");
});

it("turns the name back into words", () => {
  expect(contentLabel("words-punctuation-numbers")).toBe("Words, punctuation, numbers");
  expect(contentLabel("prose-easy")).toBe("Prose, Easy");
  expect(contentLabel("code-web")).toBe("Code, HTML and CSS");
});

it("keeps the results of each own text apart", () => {
  expect(contentKey({ ...choice, mode: "custom", textId: "a1" })).toBe("custom-a1");
  expect(contentKey({ ...choice, mode: "quotes", textId: "a1" })).toBe("quotes");
});

it("adds the language to words, prose and quotes in other languages", () => {
  const spanish = { ...choice, textLanguage: "es" } as const;
  expect(contentKey(spanish)).toBe("words-es");
  expect(contentKey({ ...spanish, mode: "prose" })).toBe("prose-easy-es");
  expect(contentKey({ ...spanish, mode: "quotes" })).toBe("quotes-es");
  expect(contentKey({ ...spanish, mode: "code" })).toBe("code-go");
  expect(contentLabel("prose-easy-sw")).toBe("Prose, Easy, Swahili");
});
