import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { KeyStats } from "@/engine";
import { createStorage, isRecord } from "@/lib/storage";

/** Past this many presses old ones fade, so the numbers show current skill. */
const RECENT = 1000;

type State = { keys: KeyStats };

const EMPTY: State = { keys: {} };

export const useKeyStats = create<State>()(
  persist(() => EMPTY, {
    name: "typesonic:keys",
    version: 1,
    storage: createStorage(parseKeyStats),
  })
);

export function recordKeys(added: KeyStats) {
  const keys = { ...useKeyStats.getState().keys };
  for (const [key, totals] of Object.entries(added)) {
    const sum = (keys[key] ?? [0, 0, 0, 0]).map((n, i) => n + totals[i]);
    const fade = sum[0] > RECENT ? 0.5 : 1;
    keys[key] = sum.map((n) => Math.round(n * fade)) as KeyStats[string];
  }
  useKeyStats.setState({ keys });
}

export function clearKeyStats() {
  useKeyStats.setState(EMPTY);
}

export function parseKeyStats(value: unknown): State | null {
  if (!isRecord(value) || !isRecord(value.keys)) return null;
  const valid = Object.entries(value.keys).filter(
    (entry): entry is [string, KeyStats[string]] =>
      entry[0].length === 1 &&
      Array.isArray(entry[1]) &&
      entry[1].length === 4 &&
      entry[1].every((n) => Number.isInteger(n) && n >= 0)
  );
  return { keys: Object.fromEntries(valid) };
}
