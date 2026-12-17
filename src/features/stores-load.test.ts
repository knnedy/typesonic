import { afterEach, beforeEach, expect, it, vi } from "vitest";

// Stores read localStorage while their module loads, so import them fresh.
const saved = new Map<string, string>();

beforeEach(() => {
  vi.resetModules();
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => void saved.set(key, value),
      removeItem: (key: string) => void saved.delete(key),
    },
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  saved.clear();
});

it("loads saved history on startup", async () => {
  const entry = {
    id: "1",
    date: "2026-12-17T10:00:00.000Z",
    content: "prose-easy",
    duration: 30,
    wpm: 50,
    rawWpm: 55,
    accuracy: 95,
    consistency: null,
    errors: 1,
    mistakes: 2,
    correctWords: 20,
    elapsedMs: 30_000,
  };
  const state = { entries: [entry], bests: { "prose-easy-30": 50 }, paces: {}, streak: 1 };
  saved.set("typesonic:history", JSON.stringify({ state, version: 2 }));
  const { useHistory } = await import("./history/history-store");
  expect(useHistory.getState()).toEqual(state);
});

it("loads saved settings on startup", async () => {
  const state = { duration: 60, theme: "vaporwave", focusMode: false };
  saved.set("typesonic:settings", JSON.stringify({ state, version: 2 }));
  const { useSettings } = await import("./settings/settings-store");
  expect(useSettings.getState()).toMatchObject(state);
});

it("starts over with history from before the new texts", async () => {
  const state = { entries: [], bests: { "easy-30": 90 }, streak: 3 };
  saved.set("typesonic:history", JSON.stringify({ state, version: 1 }));
  const { useHistory } = await import("./history/history-store");
  expect(useHistory.getState()).toEqual({
    entries: [],
    bests: {},
    paces: {},
    streak: 0,
  });
});

it("turns focus mode on for settings saved before the redesign", async () => {
  const state = { duration: 60, focusMode: false };
  saved.set("typesonic:settings", JSON.stringify({ state, version: 1 }));
  const { useSettings } = await import("./settings/settings-store");
  expect(useSettings.getState()).toMatchObject({ duration: 60, focusMode: true });
});
