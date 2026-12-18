import { contentKey, type ContentChoice } from "./choices";
import { useKeyStats } from "@/features/history/key-stats-store";
import { makePractice, makeWords } from "./common-words";
import manifest from "./manifest.json";
import { locate } from "./order";
import { findWeakKeys } from "./weak-keys";
import { setPosition, splitText, useTexts } from "./texts-store";
import { setUsed, useProgress } from "./progress-store";

export type Source = { title: string; by: string; url: string; license: string };
export type Piece = { text: string; source: Source | null };

/** An endless supply of texts for one kind of content. */
export type Deck = {
  /** Goes between two pieces. */
  separator: string;
  /** The next piece, or null when `load` has to finish first. */
  next(): Piece | null;
  /** Rejects when the texts can't be downloaded. */
  load(): Promise<void>;
  /** Marks the pieces dealt so far as used, so they don't come back soon. */
  markUsed(): void;
  /** Told where typing ended, counted from the start of the test. */
  stoppedAt?(characters: number): void;
};

type Chunk = { sources: Source[]; passages: [text: string, source: number][] };

const WORDS_PER_PIECE = 50;
const chunks = new Map<string, Chunk>();

export function openDeck(choice: ContentChoice): Deck {
  switch (choice.mode) {
    case "words":
      return choice.textLanguage === "en"
        ? endlessDeck(() => makeWords(WORDS_PER_PIECE, choice))
        : wordsDeck(choice);
    case "practice": {
      const weak = findWeakKeys(useKeyStats.getState().keys);
      return endlessDeck(() => makePractice(WORDS_PER_PIECE, weak ?? []));
    }
    case "custom":
      return customDeck(choice.textId);
    default:
      return libraryDeck(choice);
  }
}

/** Texts made on the spot, so there is nothing to download or remember. */
function endlessDeck(make: () => string): Deck {
  return {
    separator: " ",
    next: () => ({ text: make(), source: null }),
    load: async () => {},
    markUsed: () => {},
  };
}

const wordLists = new Map<string, string[]>();

/** Common words in another language, whose list downloads on first use. */
function wordsDeck(choice: ContentChoice): Deck {
  const url = `/content/words-${choice.textLanguage}.json`;
  return {
    separator: " ",
    next() {
      const words = wordLists.get(url);
      if (!words) return null;
      const text = makeWords(WORDS_PER_PIECE, {
        ...choice,
        words,
        opensQuestions: choice.textLanguage === "es",
      });
      return { text, source: null };
    },
    async load() {
      if (wordLists.has(url)) return;
      const response = await fetch(url);
      if (!response.ok) throw new Error(`${response.status} for ${url}`);
      wordLists.set(url, await response.json());
    },
    markUsed: () => {},
  };
}

/** One of the user's own texts. It goes on where typing last stopped. */
function customDeck(id: string | null): Deck {
  const saved = useTexts.getState().texts.find((text) => text.id === id);
  const pieces = saved ? splitText(saved.text) : [];
  let position = saved?.position ?? 0;
  let length = 0;
  const dealt: { end: number; next: number }[] = [];

  return {
    // Pieces keep their own spaces and line breaks.
    separator: "",
    next() {
      const text = pieces[position % pieces.length];
      if (!text) return null;
      position = (position + 1) % pieces.length;
      length += text.length;
      dealt.push({ end: length, next: position });
      return { text, source: null };
    },
    load: async () => {},
    markUsed: () => {},
    stoppedAt(characters) {
      const done = dealt.findLast(({ end }) => end <= characters);
      if (id && done) setPosition(id, done.next);
    },
  };
}

function libraryDeck(choice: ContentChoice): Deck {
  const set = contentKey(choice);
  const { seed, used } = useProgress.getState();
  const size = {
    chunks: (manifest.chunks as Record<string, number>)[set],
    chunkSize: manifest.chunkSize,
    seed,
  };
  let position = used[set] ?? 0;

  const urlAt = (at: number) => `/content/${set}/${locate(at, size).chunk}.json`;
  // Offline, a file of this set that did download stands in for the missing one.
  let standIn: Chunk | null = null;

  return {
    separator: choice.mode === "code" ? "\n\n" : " ",
    next() {
      const chunk = chunks.get(urlAt(position)) ?? standIn;
      if (!chunk) return null;
      const { index } = locate(position, size);
      const [text, source] = chunk.passages[index % chunk.passages.length];
      position++;
      // Fetch the next file well before this one runs out.
      void fetchChunk(urlAt(position + 10)).catch(() => {});
      return { text, source: chunk.sources[source] };
    },
    async load() {
      const url = urlAt(position);
      try {
        const stand = await fetchChunk(url);
        standIn = stand ?? null;
      } catch (error) {
        standIn = [...chunks].find(([key]) => key.startsWith(`/content/${set}/`))?.[1] ?? null;
        if (!standIn) throw error;
      }
    },
    markUsed: () => setUsed(set, position),
  };
}

/** Keeps the file, or returns it when the service worker sent another as a stand-in. */
async function fetchChunk(url: string): Promise<Chunk | void> {
  if (chunks.has(url)) return;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} for ${url}`);
  const chunk: Chunk = await response.json();
  if (response.headers.get("x-stand-in")) return chunk;
  chunks.set(url, chunk);
}
