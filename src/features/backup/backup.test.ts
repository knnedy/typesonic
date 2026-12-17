import { beforeEach, describe, expect, it } from "vitest";
import { setUsed, useProgress } from "@/features/content/progress-store";
import { saveText, useTexts } from "@/features/content/texts-store";
import {
  MAX_ENTRIES,
  recordResult,
  useHistory,
} from "@/features/history/history-store";
import {
  clearKeyStats,
  recordKeys,
  useKeyStats,
} from "@/features/history/key-stats-store";
import {
  DEFAULT_SETTINGS,
  updateSettings,
  useSettings,
} from "@/features/settings/settings-store";
import { createBackup, restoreBackup } from "./backup";

const play = (wpm: number) =>
  recordResult(
    {
      wpm,
      rawWpm: wpm,
      accuracy: 95,
      consistency: null,
      errors: 0,
      mistakes: 0,
      correctWords: 1,
      elapsedMs: 30_000,
    },
    { content: "words", duration: 30 },
    { completed: true }
  );

const reset = () => {
  useHistory.setState(useHistory.getInitialState(), true);
  useSettings.setState(DEFAULT_SETTINGS, true);
  useProgress.setState({ seed: 1, used: {} });
  clearKeyStats();
  useTexts.setState({ texts: [] });
};
beforeEach(reset);

describe("backup", () => {
  it("brings everything to another browser", () => {
    play(50);
    play(60);
    updateSettings({ theme: "vaporwave", volume: 20 });
    setUsed("prose-easy", 12);
    recordKeys({ a: [5, 1, 4, 400] });
    saveText({ title: "Mine", text: "My own text" });
    const before = [useTexts, useHistory, useSettings, useProgress, useKeyStats].map((s) => s.getState());
    const file = createBackup();
    reset();
    expect(restoreBackup(file)).toBe(2);
    expect(
      [useTexts, useHistory, useSettings, useProgress, useKeyStats].map((s) => s.getState())
    ).toEqual(before);
  });

  it("adds to existing results and changes nothing the second time", () => {
    play(80);
    recordKeys({ a: [5, 1, 4, 400] });
    const file = createBackup();
    reset();
    play(40);
    expect(restoreBackup(file)).toBe(1);
    const merged = useHistory.getState();
    expect(merged.entries).toHaveLength(2);
    expect(merged.bests).toEqual({ "words-30": 80 });
    expect(restoreBackup(file)).toBe(0);
    expect(useHistory.getState()).toEqual(merged);
    expect(useKeyStats.getState().keys.a).toEqual([5, 1, 4, 400]);
  });

  it("refuses other files without touching anything", () => {
    play(50);
    const before = useHistory.getState();
    for (const file of ["", "hello", "[]", '{"app":"other"}']) {
      expect(() => restoreBackup(file)).toThrow("not a TypeSonic backup");
    }
    expect(() => restoreBackup('{"app":"typesonic","format":2}')).toThrow("newer");
    expect(useHistory.getState()).toBe(before);
  });

  it("stays far below the 5 MB browser limit when history is full", () => {
    for (let i = 0; i < MAX_ENTRIES; i++) play(50.5 + i / 7);
    const size = createBackup().length;
    expect(size).toBeLessThan(300_000);
  });

  it("keeps the ghost that belongs to the better run", () => {
    const store = (wpm: number, pace?: number[]) =>
      useHistory.setState({
        bests: { "words-30": wpm },
        paces: pace ? { "words-30": pace } : {},
      });
    store(80, [8]);
    const fast = createBackup();
    store(90);
    const fastestWithoutPace = createBackup();

    store(40, [4]);
    restoreBackup(fast);
    expect(useHistory.getState().paces).toEqual({ "words-30": [8] });
    restoreBackup(fastestWithoutPace);
    expect(useHistory.getState().paces).toEqual({});
    restoreBackup(fast);
    expect(useHistory.getState().bests).toEqual({ "words-30": 90 });
    expect(useHistory.getState().paces).toEqual({});
  });
});
