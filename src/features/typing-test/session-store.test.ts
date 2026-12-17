import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useHistory } from "@/features/history/history-store";
import { updateSettings } from "@/features/settings/settings-store";
import { discardTest, startTest, stopTest, typeInput, useSession } from "./session-store";

const state = () => useSession.getState();
const entries = () => useHistory.getState().entries;

beforeEach(() => {
  vi.useFakeTimers();
  useHistory.setState(useHistory.getInitialState(), true);
  useSession.setState(useSession.getInitialState(), true);
  updateSettings({ difficulty: "easy", duration: 15 });
});
afterEach(() => vi.useRealTimers());

describe("typing test", () => {
  it("waits for the first keystroke before counting down", () => {
    startTest();
    vi.advanceTimersByTime(60_000);
    expect(state().session?.status).toBe("ready");
    expect(state().secondsLeft).toBe(15);
  });

  it("counts down and saves the result when time runs out", () => {
    startTest();
    typeInput(state().session!.text.slice(0, 10));
    vi.advanceTimersByTime(5_000);
    expect(state().secondsLeft).toBe(10);
    vi.advanceTimersByTime(10_000);
    expect(state().result).toMatchObject({ wpm: 8, isNewBest: true, duration: 15 });
    expect(state().secondsLeft).toBe(0);
    expect(entries()).toHaveLength(1);
  });

  it("saves the result when the text is finished early", () => {
    startTest();
    const { text } = state().session!;
    typeInput(text.slice(0, -1));
    vi.advanceTimersByTime(6_000);
    typeInput(text);
    expect(state().result).toMatchObject({ elapsedMs: 6_000, accuracy: 100, isNewBest: true });
    expect(entries()).toHaveLength(1);
    vi.advanceTimersByTime(60_000);
    expect(entries()).toHaveLength(1);
  });

  it("updates the live speed once a second", () => {
    startTest();
    typeInput(state().session!.text.slice(0, 10));
    vi.advanceTimersByTime(900);
    expect(state().liveWpm).toBeNull();
    vi.advanceTimersByTime(5_100);
    expect(state().liveWpm).toBe(20);
    startTest();
    expect(state().liveWpm).toBeNull();
  });

  it("runs one timer after a quick stop and restart", () => {
    startTest();
    typeInput("x");
    vi.advanceTimersByTime(500);
    stopTest();
    startTest();
    typeInput("x");
    expect(vi.getTimerCount()).toBe(1);
    vi.advanceTimersByTime(5_000);
    expect(state().secondsLeft).toBe(10);
  });

  it("does not count a stopped test as a personal best", () => {
    startTest();
    typeInput(state().session!.text.slice(0, 20));
    vi.advanceTimersByTime(200);
    stopTest();
    expect(state().result?.isNewBest).toBe(false);
    expect(entries()).toHaveLength(1);
  });

  it("ignores a stop before typing", () => {
    startTest();
    const { session } = state();
    stopTest();
    expect(state()).toMatchObject({ session, result: null });
    expect(entries()).toHaveLength(0);
  });

  it("saves nothing when a running test is replaced or discarded", () => {
    for (const leave of [startTest, discardTest]) {
      startTest();
      typeInput("x");
      leave();
      expect(vi.getTimerCount()).toBe(0);
      vi.advanceTimersByTime(60_000);
    }
    expect(state().session).toBeNull();
    expect(entries()).toHaveLength(0);
  });
});
