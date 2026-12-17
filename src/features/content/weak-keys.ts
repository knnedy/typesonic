import type { KeyStats } from "@/engine";

/** Fewer presses than this say little about a key. */
export const MIN_PRESSES = 15;
/** Letters to have enough presses of before practice is useful. */
const MIN_LETTERS = 10;
const WEAK_KEYS = 5;
/** Roughly what noticing and fixing a mistake costs. */
const MISTAKE_MS = 1000;

export type KeySummary = {
  typed: number;
  /** 0-100. */
  accuracy: number;
  /** Average time to hit it after another key; null when never timed. */
  ms: number | null;
};

/** Adds up the characters of one key, such as "a" and "A". */
export function summarizeKey(
  stats: KeyStats,
  characters: readonly string[]
): KeySummary | null {
  const sum = (i: number) =>
    characters.reduce((total, char) => total + (stats[char]?.[i] ?? 0), 0);
  const [typed, missed, timed, ms] = [sum(0), sum(1), sum(2), sum(3)];
  if (typed === 0) return null;
  return {
    typed,
    accuracy: ((typed - missed) / typed) * 100,
    ms: timed > 0 ? ms / timed : null,
  };
}

/** The letters that cost the most time, worst first. Null without enough data. */
export function findWeakKeys(stats: KeyStats): string[] | null {
  const letters = "abcdefghijklmnopqrstuvwxyz".split("").flatMap((letter) => {
    const key = summarizeKey(stats, [letter, letter.toUpperCase()]);
    if (!key || key.ms === null || key.typed < MIN_PRESSES) return [];
    return [{ letter, cost: key.ms + (1 - key.accuracy / 100) * MISTAKE_MS }];
  });
  if (letters.length < MIN_LETTERS) return null;
  return letters
    .sort((a, b) => b.cost - a.cost)
    .slice(0, WEAK_KEYS)
    .map(({ letter }) => letter);
}
