import { describe, expect, it } from "vitest";
import { locate } from "./order";

const set = { chunks: 4, chunkSize: 10, seed: 42 };
const walk = (from: number, count: number, options = set) =>
  Array.from({ length: count }, (_, i) => {
    const { chunk, index } = locate(from + i, options);
    return chunk * options.chunkSize + index;
  });

describe("locate", () => {
  it("visits every passage once before repeating any", () => {
    expect(new Set(walk(0, 40)).size).toBe(40);
    expect(new Set(walk(40, 40)).size).toBe(40);
  });

  it("uses a new order for each round and each browser", () => {
    expect(walk(40, 40)).not.toEqual(walk(0, 40));
    expect(walk(0, 40, { ...set, seed: 7 })).not.toEqual(walk(0, 40));
  });

  it("stays in one file for a whole file's worth of passages", () => {
    const files = walk(0, 10).map((id) => Math.floor(id / 10));
    expect(new Set(files).size).toBe(1);
  });

  it("finds the same passage again after a reload", () => {
    expect(locate(17, set)).toEqual(locate(17, set));
  });
});
