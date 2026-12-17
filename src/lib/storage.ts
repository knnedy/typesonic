import type { PersistStorage } from "zustand/middleware";

type Backend = Pick<Storage, "getItem" | "setItem" | "removeItem">;

const LEGACY_KEYS = [
  "typing-test-store",
  "typing-history",
  "personal-best",
  "theme",
  "focus-mode",
  "keyboard-layout",
  "instant-feedback",
  "fullscreen-mode",
];

const browserStorage = (): Backend | null =>
  typeof window === "undefined" ? null : window.localStorage;

/** localStorage that never throws. `parse` returns null for data it rejects. */
export function createStorage<T>(
  parse: (value: unknown) => T | null,
  getBackend: () => Backend | null = browserStorage
): PersistStorage<T> {
  return {
    getItem: (key) =>
      attempt(`read ${key}`, () => {
        const raw = getBackend()?.getItem(key);
        const saved = raw ? JSON.parse(raw) : null;
        const state = parse(saved?.state);
        return state && { state, version: saved.version };
      }),
    setItem: (key, value) =>
      attempt(`save ${key}`, () =>
        getBackend()?.setItem(key, JSON.stringify(value))
      ),
    removeItem: (key) =>
      attempt(`remove ${key}`, () => getBackend()?.removeItem(key)),
  };
}

/** Clears data saved before the Stage 2 rewrite; its scores don't compare. */
export function removeLegacyData(getBackend = browserStorage) {
  attempt("remove old data", () => {
    const backend = getBackend();
    for (const key of LEGACY_KEYS) backend?.removeItem(key);
  });
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function attempt<R>(action: string, run: () => R): R | null {
  try {
    return run();
  } catch (error) {
    console.warn(`Could not ${action}:`, error);
    return null;
  }
}
