import { create } from "zustand";
import { persist } from "zustand/middleware";
import { createStorage, isRecord } from "@/lib/storage";

type Progress = {
  /** Gives this browser its own order of texts. */
  seed: number;
  /** How many passages of each set have been used. */
  used: Record<string, number>;
};

const newSeed = () => Math.floor(Math.random() * 2 ** 31);

export const useProgress = create<Progress>()(
  persist((): Progress => ({ seed: newSeed(), used: {} }), {
    name: "typesonic:progress",
    version: 1,
    storage: createStorage(parseProgress),
  })
);

export function setUsed(set: string, count: number) {
  useProgress.setState(({ used }) => ({ used: { ...used, [set]: count } }));
}

export function parseProgress(value: unknown): Progress | null {
  if (!isRecord(value) || !Number.isInteger(value.seed)) return null;
  const used = isRecord(value.used) ? Object.entries(value.used) : [];
  return {
    seed: value.seed as number,
    used: Object.fromEntries(
      used.filter(
        (entry): entry is [string, number] =>
          Number.isInteger(entry[1]) && (entry[1] as number) >= 0
      )
    ),
  };
}
