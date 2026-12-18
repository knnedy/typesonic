import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ContentChoice } from "./choices";
import { openDeck } from "./deck";
import { useProgress } from "./progress-store";

vi.mock("./manifest.json", () => ({
  default: { chunkSize: 5, chunks: { "prose-easy": 2, "prose-medium": 4, "prose-hard": 2, "code-go": 2 } },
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

const deal = async (count: number, choice = prose) => {
  const deck = openDeck(choice);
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

  it("deals from texts it already has when a download fails", async () => {
    const medium = { ...prose, difficulty: "medium" as const };
    const { deck } = await deal(1, medium);
    const loaded = vi.mocked(fetch).mock.calls.map(([url]) => String(url));
    vi.mocked(fetch).mockRejectedValue(new TypeError("Failed to fetch"));
    for (let i = 0; i < 19; i++) {
      await deck.load();
      const text = deck.next()!.text;
      expect(loaded).toContain(text.split("#")[0]);
    }
  });

  it("uses a stand-in text file but downloads the real one later", async () => {
    const hard = { ...prose, difficulty: "hard" as const };
    vi.mocked(fetch).mockImplementation(async (url) => {
      const response = respond(`${url}:stand-in`);
      response.headers.set("x-stand-in", "1");
      return response;
    });
    const first = await deal(1, hard);
    expect(first.texts[0]).toContain(":stand-in");
    vi.mocked(fetch).mockImplementation(async (url) => respond(String(url)));
    const second = await deal(1, hard);
    expect(second.texts[0]).not.toContain(":stand-in");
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
