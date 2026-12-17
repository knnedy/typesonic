import { expect, it } from "vitest";
import { contentKey, type ContentChoice } from "./choices";

const choice: ContentChoice = {
  mode: "words",
  difficulty: "easy",
  language: "go",
  punctuation: false,
  numbers: false,
};

it("names each kind of content by the options that matter to it", () => {
  expect(contentKey(choice)).toBe("words");
  expect(contentKey({ ...choice, punctuation: true, numbers: true })).toBe(
    "words-punctuation-numbers"
  );
  expect(contentKey({ ...choice, mode: "prose", numbers: true })).toBe("prose-easy");
  expect(contentKey({ ...choice, mode: "code" })).toBe("code-go");
});
