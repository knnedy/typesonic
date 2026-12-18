import { describe, expect, it } from "vitest";
import { shareSummary, testName } from "./share-text";

const result = { wpm: 87.4, accuracy: 96.6, content: "prose-easy", duration: 30 };

describe("share text", () => {
  it("names the kind of test", () => {
    expect(testName(result)).toBe("Prose, Easy · 30 seconds");
  });

  it("rounds the numbers and links the site", () => {
    expect(shareSummary(result)).toEqual({
      text: "87 wpm at 97% accuracy on TypeSonic (Prose, Easy · 30 seconds). https://typesonic.vercel.app",
      fileName: "typesonic-87-wpm.png",
    });
  });
});
