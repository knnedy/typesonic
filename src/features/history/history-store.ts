import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Metrics } from "@/engine";
import { createStorage, isRecord } from "@/lib/storage";

export const MAX_ENTRIES = 500;

/** Results only compare within the same content and length. */
export type TestKind = {
  /** See `contentKey`. */
  content: string;
  duration: number;
};

export type HistoryEntry = TestKind &
  Metrics & {
    id: string;
    /** ISO 8601. */
    date: string;
  };

type HistoryState = {
  /** Newest first. */
  entries: HistoryEntry[];
  /** Best WPM per kind of test, kept even when its entry is deleted. */
  bests: Record<string, number>;
  /** Correct characters after each second of every best, for ghost races. */
  paces: Record<string, number[]>;
  /** New personal bests in a row. */
  streak: number;
};

export type Recorded = { isNewBest: boolean; previousBest: number | null };

const EMPTY: HistoryState = { entries: [], bests: {}, paces: {}, streak: 0 };

export const useHistory = create<HistoryState>()(
  persist(() => EMPTY, {
    name: "typesonic:history",
    version: 2,
    // Version 1 scores came from easier, shorter texts and don't compare.
    migrate: () => EMPTY,
    storage: createStorage(parseHistory),
  })
);

export const kindKey = (kind: TestKind) => `${kind.content}-${kind.duration}`;

/** Saves a result. Tests that were stopped early never set a personal best. */
export function recordResult(
  metrics: Metrics,
  kind: TestKind,
  options: { completed: boolean; pace?: number[] }
): Recorded {
  const { entries, bests, paces, streak } = useHistory.getState();
  const key = kindKey(kind);
  const previousBest = bests[key] ?? null;
  const isNewBest = options.completed && metrics.wpm > (previousBest ?? 0);

  const entry: HistoryEntry = {
    ...metrics,
    content: kind.content,
    duration: kind.duration,
    id: crypto.randomUUID(),
    date: new Date().toISOString(),
  };
  useHistory.setState({
    entries: [entry, ...entries].slice(0, MAX_ENTRIES),
    bests: isNewBest ? { ...bests, [key]: metrics.wpm } : bests,
    paces:
      isNewBest && options.pace ? { ...paces, [key]: options.pace } : paces,
    streak: isNewBest ? streak + 1 : options.completed ? 0 : streak,
  });
  return { isNewBest, previousBest };
}

export function deleteEntry(id: string) {
  useHistory.setState(({ entries }) => ({
    entries: entries.filter((entry) => entry.id !== id),
  }));
}

export function clearEntries() {
  useHistory.setState({ entries: [] });
}

export function resetBests() {
  useHistory.setState({ bests: {}, paces: {}, streak: 0 });
}

/** Drops damaged entries and keeps the rest. */
export function parseHistory(value: unknown): HistoryState | null {
  if (!isRecord(value)) return null;
  const bests = isRecord(value.bests) ? Object.entries(value.bests) : [];
  const paces = isRecord(value.paces) ? Object.entries(value.paces) : [];
  return {
    entries: Array.isArray(value.entries)
      ? value.entries.filter(isEntry).slice(0, MAX_ENTRIES)
      : [],
    bests: Object.fromEntries(
      bests.filter((best): best is [string, number] => isNumber(best[1]))
    ),
    paces: Object.fromEntries(
      paces.filter(
        (entry): entry is [string, number[]] =>
          Array.isArray(entry[1]) && entry[1].every(isNumber)
      )
    ),
    streak: isNumber(value.streak) ? value.streak : 0,
  };
}

// Must be hoisted: the store parses saved data while this module loads.
function isNumber(value: unknown): value is number {
  return Number.isFinite(value);
}

function isEntry(value: unknown): value is HistoryEntry {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.date === "string" &&
    !Number.isNaN(Date.parse(value.date)) &&
    typeof value.content === "string" &&
    [
      value.duration,
      value.wpm,
      value.rawWpm,
      value.accuracy,
      value.errors,
      value.mistakes,
      value.correctWords,
      value.elapsedMs,
    ].every(isNumber) &&
    (value.consistency === null || isNumber(value.consistency))
  );
}
