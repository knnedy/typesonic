import { contentKey, type ContentChoice } from "./choices";
import { useKeyStats } from "@/features/history/key-stats-store";
import { makePractice, makeWords } from "./common-words";
import manifest from "./manifest.json";
import { locate } from "./order";
import { findWeakKeys } from "./weak-keys";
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
};

type Chunk = { sources: Source[]; passages: [text: string, source: number][] };

const WORDS_PER_PIECE = 50;
const chunks = new Map<string, Chunk>();

export function openDeck(choice: ContentChoice): Deck {
  switch (choice.mode) {
    case "words":
      return endlessDeck(() => makeWords(WORDS_PER_PIECE, choice));
    case "practice": {
      const weak = findWeakKeys(useKeyStats.getState().keys);
      return endlessDeck(() => makePractice(WORDS_PER_PIECE, weak ?? []));
    }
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

  return {
    separator: choice.mode === "code" ? "\n\n" : " ",
    next() {
      const chunk = chunks.get(urlAt(position));
      if (!chunk) return null;
      const [text, source] = chunk.passages[locate(position, size).index];
      position++;
      // Fetch the next file well before this one runs out.
      void fetchChunk(urlAt(position + 10)).catch(() => {});
      return { text, source: chunk.sources[source] };
    },
    load: () => fetchChunk(urlAt(position)),
    markUsed: () => setUsed(set, position),
  };
}

async function fetchChunk(url: string): Promise<void> {
  if (chunks.has(url)) return;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} for ${url}`);
  chunks.set(url, await response.json());
}
