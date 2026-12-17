import { useSettings } from "@/features/settings/settings-store";
import { getKeySound } from "./key-map";
import { SAMPLE_NAMES, sampleUrl, type SampleName, type SoundPack } from "./packs";
import { levelPack, measure } from "./samples";

type Sample = { buffer: AudioBuffer; offset: number; gain: number };
type LoadedPack = Record<SampleName, Sample>;

const PREVIEW_KEYS = ["KeyT", "KeyY", "KeyP", "KeyE", "Space"];

const packs = new Map<SoundPack, Promise<LoadedPack>>();
let current: LoadedPack | null = null;
let output: { context: AudioContext; master: GainNode } | null = null;

/** Fetches and prepares a pack so its first key press plays without delay. */
export async function loadPack(id: SoundPack): Promise<void> {
  const loaded = await getPack(id);
  if (useSettings.getState().soundPack === id) current = loaded;
}

/** Plays a key going down. Returns false for keys that have no sound. */
export function pressKey(code: string): boolean {
  const sound = getKeySound(code);
  if (!sound) return false;
  if (current) play(current[sound.press], { pan: sound.pan });
  return true;
}

export function releaseKey(code: string) {
  const sound = getKeySound(code);
  if (sound && current) play(current[sound.release], { pan: sound.pan });
}

/** A dull knock, layered under the key sound. */
export function playMistake() {
  const { context, master } = getOutput();
  const now = context.currentTime;
  const knock = context.createOscillator();
  const gain = context.createGain();
  knock.frequency.setValueAtTime(170, now);
  knock.frequency.exponentialRampToValueAtTime(70, now + 0.07);
  gain.gain.setValueAtTime(0.3, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
  knock.connect(gain).connect(master);
  knock.start(now);
  knock.stop(now + 0.1);
}

/** Types a short word with the chosen pack. */
export async function previewPack(id: SoundPack) {
  getOutput();
  const pack = await getPack(id);
  let delay = 0.02;
  for (const code of PREVIEW_KEYS) {
    const sound = getKeySound(code)!;
    play(pack[sound.press], { pan: sound.pan, delay });
    play(pack[sound.release], { pan: sound.pan, delay: delay + 0.07 });
    delay += 0.1 + Math.random() * 0.04;
  }
}

function getPack(id: SoundPack): Promise<LoadedPack> {
  let pack = packs.get(id);
  if (!pack) {
    pack = fetchPack(id);
    packs.set(id, pack);
    pack.catch(() => packs.delete(id));
  }
  return pack;
}

async function fetchPack(id: SoundPack): Promise<LoadedPack> {
  // Decoding needs no permission, unlike starting a real AudioContext.
  const decoder = new OfflineAudioContext(1, 1, 44100);
  const entries = await Promise.all(
    SAMPLE_NAMES.map(async (name) => {
      const response = await fetch(sampleUrl(id, name));
      if (!response.ok) throw new Error(`${response.status} for ${name}`);
      const data = await response.arrayBuffer();
      const buffer = await decoder.decodeAudioData(data);
      const measured = measure(buffer.getChannelData(0), buffer.sampleRate);
      return { name, buffer, measured };
    })
  );
  const gains = levelPack(
    Object.fromEntries(entries.map((e) => [e.name, e.measured])) as Record<
      SampleName,
      ReturnType<typeof measure>
    >
  );
  return Object.fromEntries(
    entries.map(({ name, buffer, measured }) => [
      name,
      { buffer, offset: measured.offset, gain: gains[name] },
    ])
  ) as LoadedPack;
}

function play(sample: Sample, options: { pan: number; delay?: number }) {
  const { context, master } = getOutput();
  const source = context.createBufferSource();
  const gain = context.createGain();
  const panner = context.createStereoPanner();
  source.buffer = sample.buffer;
  // Small random changes keep repeated keys from sounding mechanical.
  source.playbackRate.value = 0.97 + Math.random() * 0.06;
  gain.gain.value = sample.gain * (0.85 + Math.random() * 0.15);
  panner.pan.value = options.pan;
  source.connect(gain).connect(panner).connect(master);
  const when = options.delay ? context.currentTime + options.delay : 0;
  source.start(when, sample.offset);
}

/** Browsers only allow sound after a key press or click, so create it late. */
function getOutput() {
  if (!output) {
    const context = new AudioContext({ latencyHint: "interactive" });
    const master = context.createGain();
    master.connect(context.destination);
    output = { context, master };
  }
  if (output.context.state !== "running") void output.context.resume();
  // Squared, because loudness is heard on a curve.
  const level = useSettings.getState().volume / 100;
  output.master.gain.value = level * level;
  return output;
}
