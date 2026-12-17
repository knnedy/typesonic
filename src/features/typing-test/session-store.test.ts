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
  updateSettings({ mode: "words", numbers: false, duration: 15 });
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

  it("never runs out of text, however fast the typing", () => {
    startTest();
    for (let i = 0; i < 100; i++) {
      const { text, input } = state().session!;
      expect(text.length - input.length).toBeGreaterThanOrEqual(200);
      typeInput(text.slice(0, input.length + 100));
    }
    expect(state().session?.status).toBe("running");
    vi.advanceTimersByTime(15_000);
    expect(state().result?.accuracy).toBe(100);
    expect(entries()).toHaveLength(1);
  });

  it("saves the kind of content with the result", () => {
    updateSettings({ numbers: true });
    startTest();
    typeInput("x");
    vi.advanceTimersByTime(15_000);
    expect(entries()[0]).toMatchObject({ content: "words-numbers", duration: 15 });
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

  it("waits for texts to load, and can recover from a failure", async () => {
    const fetchTexts = vi.fn().mockRejectedValueOnce(new Error("offline"));
    vi.stubGlobal("fetch", fetchTexts);
    vi.spyOn(console, "warn").mockImplementation(() => {});
    updateSettings({ mode: "prose" });
    startTest();
    expect(state().session).toBeNull();
    await vi.waitFor(() => expect(state().loadFailed).toBe(true));

    const source = { title: "Book", by: "Author", url: "/book", license: "-" };
    fetchTexts.mockImplementation(async () =>
      Response.json({
        sources: [source],
        passages: Array.from({ length: 50 }, (_, i) => [`Text ${i}. `.repeat(30).trim(), 0]),
      })
    );
    startTest();
    expect(state().loadFailed).toBe(false);
    await vi.waitFor(() => expect(state().session).not.toBeNull());

    typeInput(state().session!.text.slice(0, 10));
    vi.advanceTimersByTime(15_000);
    expect(state().result?.sources).toEqual([source]);
    vi.unstubAllGlobals();
  });

  it("races the best run of the same kind, once there is one", () => {
    updateSettings({ ghost: true });
    const play = () => {
      startTest();
      const { pace } = state();
      typeInput(state().session!.text.slice(0, 50));
      vi.advanceTimersByTime(15_000);
      return pace;
    };
    expect(play()).toBeNull();
    expect(play()).toEqual(Array(15).fill(50));
    updateSettings({ ghost: false });
    expect(play()).toBeNull();
  });

  it("keeps practice out of the personal bests", () => {
    updateSettings({ mode: "practice" });
    startTest();
    typeInput(state().session!.text.slice(0, 50));
    vi.advanceTimersByTime(15_000);
    expect(state().result?.isNewBest).toBe(false);
    expect(useHistory.getState().bests).toEqual({});
    expect(entries()[0].content).toBe("practice");
  });
});
