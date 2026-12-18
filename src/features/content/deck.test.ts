import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ContentChoice } from "./choices";
import { openDeck } from "./deck";
import { useProgress } from "./progress-store";

vi.mock("./manifest.json", () => ({
  default: { chunkSize: 5, chunks: { "prose-easy": 2, "code-go": 2 } },
}));

const prose: ContentChoice = {
  mode: "prose",
  difficulty: "easy",
  language: "go",
  textLanguage: "en",
  punctuation: false,
  numbers: false,
  textId: null,
};

const respond = (url: string) =>
  Response.json({
    sources: [{ title: "Book", by: "Author", url, license: "Public domain" }],
    passages: [0, 1, 2, 3, 4].map((n) => [`${url}#${n}`, 0]),
  });

const deal = async (count: number) => {
  const deck = openDeck(prose);
  const texts: string[] = [];
  for (let i = 0; i < count; i++) {
    await deck.load();
    texts.push(deck.next()!.text);
  }
  return { deck, texts };
};

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(async (url: string) => respond(url)));
  useProgress.setState({ seed: 1, used: {} });
});
afterEach(() => vi.unstubAllGlobals());

describe("library texts", () => {
  it("reports a failed download, and can try again", async () => {
    vi.mocked(fetch).mockResolvedValue(new Response(null, { status: 500 }));
    const deck = openDeck({ ...prose, mode: "code" });
    expect(deck.next()).toBeNull();
    await expect(deck.load()).rejects.toThrow("500");
    vi.mocked(fetch).mockImplementation(async (url) => respond(String(url)));
    await deck.load();
    expect(deck.next()?.source?.title).toBe("Book");
  });

  it("deals every text once before repeating", async () => {
    const { texts } = await deal(10);
    expect(new Set(texts).size).toBe(10);
  });

  it("continues after the used texts next time", async () => {
    const first = await deal(3);
    first.deck.markUsed();
    const second = await deal(7);
    expect(new Set([...first.texts, ...second.texts]).size).toBe(10);
  });

  it("deals the same text again if it was never used", async () => {
    const first = await deal(1);
    const second = await deal(1);
    expect(second.texts).toEqual(first.texts);
  });
});

it("common words need no download", () => {
  const deck = openDeck({ ...prose, mode: "words" });
  expect(deck.next()?.text.split(" ")).toHaveLength(50);
  expect(fetch).not.toHaveBeenCalled();
});

it("downloads the common words of another language once", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => Response.json(["casa", "perro", "agua"])));
  const deck = openDeck({ ...prose, mode: "words", textLanguage: "es" });
  expect(deck.next()).toBeNull();
  await deck.load();
  await deck.load();
  expect(deck.next()?.text.split(" ").every((w) => ["casa", "perro", "agua"].includes(w))).toBe(true);
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(fetch).toHaveBeenCalledWith("/content/words-es.json");
});
