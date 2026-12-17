import { expect, it } from "vitest";
import type { Keystroke } from "@/engine";
import { toBars } from "./waveform";

const insert = (at: number, correct = true): Keystroke => ({
  at,
  kind: "insert",
  index: 0,
  char: "a",
  correct,
});

it("draws faster keys taller and marks mistakes", () => {
  const bars = toBars(
    [insert(0), insert(100), { at: 150, kind: "delete", index: 1 }, insert(200, false), insert(200), insert(5000)],
    10
  );
  expect(bars.map((b) => b.height)).toEqual([0.1, 0.5, 0.5, 0.5, 0.1]);
  expect(bars.map((b) => b.wrong)).toEqual([false, false, true, false, false]);
  expect(bars.map((b) => b.id)).toEqual([0, 1, 3, 4, 5]);
});

it("keeps only the latest bars", () => {
  const bars = toBars(Array.from({ length: 50 }, (_, i) => insert(i * 10)), 8);
  expect(bars).toHaveLength(8);
  expect(bars[7].id).toBe(49);
  expect(bars[0].height).toBe(1);
});
