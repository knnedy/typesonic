export const SOUND_PACKS = {
  cream: { name: "Cream", description: "Deep and muted" },
  topre: { name: "Topre", description: "Soft and rounded" },
  alpaca: { name: "Alpaca", description: "Smooth and quiet" },
  holypanda: { name: "Holy Panda", description: "Full, tactile thock" },
  boxnavy: { name: "Box Navy", description: "Sharp and clicky" },
  buckling: { name: "Buckling Spring", description: "Classic typewriter feel" },
} as const;

export type SoundPack = keyof typeof SOUND_PACKS;
export const SOUND_PACK_IDS = Object.keys(SOUND_PACKS) as SoundPack[];

export const SAMPLE_NAMES = [
  "press-r0",
  "press-r1",
  "press-r2",
  "press-r3",
  "press-r4",
  "press-space",
  "press-enter",
  "press-backspace",
  "release-generic",
  "release-space",
  "release-enter",
  "release-backspace",
] as const;

export type SampleName = (typeof SAMPLE_NAMES)[number];

export const sampleUrl = (pack: SoundPack, name: SampleName) =>
  `/sounds/${pack}/${name}.mp3`;
