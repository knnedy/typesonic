import { beforeEach, expect, it } from "vitest";
import { clearKeyStats, parseKeyStats, recordKeys, useKeyStats } from "./key-stats-store";

beforeEach(clearKeyStats);

it("adds up presses over tests", () => {
  recordKeys({ a: [10, 1, 8, 800] });
  recordKeys({ a: [5, 0, 5, 400], b: [1, 1, 0, 0] });
  expect(useKeyStats.getState().keys).toEqual({
    a: [15, 1, 13, 1200],
    b: [1, 1, 0, 0],
  });
});

it("lets old presses fade so recent skill counts more", () => {
  recordKeys({ a: [1000, 500, 1000, 200_000] });
  for (let i = 0; i < 30; i++) recordKeys({ a: [100, 0, 100, 10_000] });
  const [typed, missed, timed, ms] = useKeyStats.getState().keys.a;
  expect(missed / typed).toBeLessThan(0.05);
  expect(ms / timed).toBeLessThan(110);
});

it("drops damaged entries", () => {
  expect(parseKeyStats({ keys: { a: [1, 0, 0, 0], bb: [1, 0, 0, 0], c: [1], d: "x", e: [-1, 0, 0, 0] } })).toEqual({
    keys: { a: [1, 0, 0, 0] },
  });
  expect(parseKeyStats(null)).toBeNull();
});
