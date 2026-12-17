/**
 * Finds the passage at a position in this browser's own shuffled order. Every
 * passage comes up once before any repeats, one file at a time.
 */
export function locate(
  position: number,
  set: { chunks: number; chunkSize: number; seed: number }
): { chunk: number; index: number } {
  const total = set.chunks * set.chunkSize;
  const round = Math.floor(position / total);
  const inRound = position % total;
  const chunk = shuffled(set.chunks, set.seed + round)[
    Math.floor(inRound / set.chunkSize)
  ];
  const index = shuffled(set.chunkSize, set.seed + round * 1009 + chunk)[
    inRound % set.chunkSize
  ];
  return { chunk, index };
}

/** The numbers below `length`, always in the same order for a seed. */
function shuffled(length: number, seed: number): number[] {
  const random = mulberry32(seed);
  const result = Array.from({ length }, (_, i) => i);
  for (let i = length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}
