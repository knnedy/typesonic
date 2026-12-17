export type Measured = {
  /** Seconds of silence to skip so the sound starts at once. */
  offset: number;
  peak: number;
  /** RMS of the first 100 ms after the offset. */
  loudness: number;
};

// Both leave headroom, because fast typing overlaps several sounds.
const TARGET_LOUDNESS = 0.04;
const MAX_PEAK = 0.55;

/** MP3 encoding pads the start with silence, which would feel like lag. */
export function measure(data: Float32Array, sampleRate: number): Measured {
  let peak = 0;
  for (const value of data) peak = Math.max(peak, Math.abs(value));
  if (peak === 0) return { offset: 0, peak: 0, loudness: 0 };

  const onset = data.findIndex((value) => Math.abs(value) >= peak * 0.1);
  const start = Math.max(onset - Math.ceil(sampleRate / 1000), 0);
  const body = data.subarray(start, start + sampleRate / 10);
  const energy = body.reduce((sum, value) => sum + value * value, 0);
  return {
    offset: start / sampleRate,
    peak,
    loudness: Math.sqrt(energy / body.length),
  };
}

/** One gain for the whole pack, lowered only for samples that would clip. */
export function levelPack<K extends string>(
  samples: Record<K, Measured>
): Record<K, number> {
  const all = Object.values<Measured>(samples).map((s) => s.loudness);
  const median = all.sort((a, b) => a - b)[Math.floor(all.length / 2)];
  const gain = median > 0 ? TARGET_LOUDNESS / median : 1;

  const gains = {} as Record<K, number>;
  for (const name in samples) {
    const { peak } = samples[name];
    gains[name] = peak > 0 ? Math.min(gain, MAX_PEAK / peak) : gain;
  }
  return gains;
}
