import { describe, expect, it } from "vitest";
import { levelPack, measure } from "./samples";

const RATE = 1000;
/** Silence, then a constant level. */
const tone = (silence: number, level: number, length = 100) =>
  Float32Array.from({ length }, (_, i) => (i < silence ? 0 : level));

describe("measure", () => {
  it("finds where the sound starts, just before the first loud sample", () => {
    expect(measure(tone(30, 0.5), RATE).offset).toBeCloseTo(0.029);
    expect(measure(tone(0, 0.5), RATE).offset).toBe(0);
  });

  it("ignores faint noise before the sound", () => {
    const data = tone(30, 0.5);
    data[5] = 0.01;
    expect(measure(data, RATE).offset).toBeCloseTo(0.029);
  });

  it("handles complete silence", () => {
    expect(measure(new Float32Array(10), RATE)).toEqual({
      offset: 0,
      peak: 0,
      loudness: 0,
    });
  });
});

describe("levelPack", () => {
  const sample = (loudness: number, peak: number) => ({ offset: 0, loudness, peak });

  it("brings quiet and loud packs to the same level", () => {
    const quiet = levelPack({ a: sample(0.01, 0.05), b: sample(0.01, 0.05) });
    const loud = levelPack({ a: sample(0.05, 0.1), b: sample(0.05, 0.1) });
    expect(quiet.a * 0.01).toBeCloseTo(loud.a * 0.05);
  });

  it("keeps the differences between keys in one pack", () => {
    const gains = levelPack({ a: sample(0.01, 0.05), b: sample(0.012, 0.05), c: sample(0.014, 0.05) });
    expect(gains.a).toBe(gains.c);
  });

  it("never lets a sample clip", () => {
    const gains = levelPack({ a: sample(0.01, 0.05), b: sample(0.01, 0.05), c: sample(0.02, 0.9) });
    expect(gains.c * 0.9).toBeLessThan(0.6);
  });

  it("does not amplify silence", () => {
    expect(levelPack({ a: sample(0, 0) }).a).toBe(1);
  });
});
