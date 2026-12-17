import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DIFFICULTIES, type Difficulty } from "@/engine";
import { SOUND_PACK_IDS, type SoundPack } from "@/features/sounds/packs";
import { THEMES, type CardTheme } from "@/features/themes/themes";
import { createStorage, isRecord } from "@/lib/storage";

export const DURATIONS = [15, 30, 60, 120] as const;
export const KEYBOARD_LAYOUTS = [
  "standard",
  "dvorak",
  "colemak",
  "workman",
] as const;

export type Duration = (typeof DURATIONS)[number];
export type KeyboardLayout = (typeof KEYBOARD_LAYOUTS)[number];

export type Settings = {
  difficulty: Difficulty;
  /** Seconds. */
  duration: Duration;
  soundEnabled: boolean;
  soundPack: SoundPack;
  /** 0-100. */
  volume: number;
  mistakeSound: boolean;
  focusMode: boolean;
  instantFeedback: boolean;
  showLiveWpm: boolean;
  keyboardLayout: KeyboardLayout;
  theme: CardTheme;
};

export const DEFAULT_SETTINGS: Settings = {
  difficulty: "medium",
  duration: 30,
  soundEnabled: true,
  soundPack: "cream",
  volume: 70,
  mistakeSound: true,
  focusMode: false,
  instantFeedback: true,
  showLiveWpm: true,
  keyboardLayout: "standard",
  theme: "default",
};

export const useSettings = create<Settings>()(
  persist(() => DEFAULT_SETTINGS, {
    name: "typesonic:settings",
    version: 1,
    storage: createStorage(parseSettings),
  })
);

export function updateSettings(patch: Partial<Settings>) {
  useSettings.setState(patch);
}

/** Keeps every valid field and falls back to the default for the rest. */
export function parseSettings(value: unknown): Settings | null {
  if (!isRecord(value)) return null;
  const d = DEFAULT_SETTINGS;
  const themes = Object.keys(THEMES) as CardTheme[];
  return {
    difficulty: oneOf(DIFFICULTIES, value.difficulty, d.difficulty),
    duration: oneOf(DURATIONS, value.duration, d.duration),
    soundEnabled: oneOf([true, false], value.soundEnabled, d.soundEnabled),
    soundPack: oneOf(SOUND_PACK_IDS, value.soundPack, d.soundPack),
    volume: percent(value.volume, d.volume),
    mistakeSound: oneOf([true, false], value.mistakeSound, d.mistakeSound),
    focusMode: oneOf([true, false], value.focusMode, d.focusMode),
    showLiveWpm: oneOf([true, false], value.showLiveWpm, d.showLiveWpm),
    instantFeedback: oneOf(
      [true, false],
      value.instantFeedback,
      d.instantFeedback
    ),
    keyboardLayout: oneOf(
      KEYBOARD_LAYOUTS,
      value.keyboardLayout,
      d.keyboardLayout
    ),
    theme: oneOf(themes, value.theme, d.theme),
  };
}

function oneOf<T>(allowed: readonly T[], value: unknown, fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

function percent(value: unknown, fallback: number): number {
  return typeof value === "number" && value >= 0 && value <= 100
    ? value
    : fallback;
}
