import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  DIFFICULTIES,
  LANGUAGES,
  MODES,
  TEXT_LANGUAGES,
  type ContentChoice,
} from "@/features/content/choices";
import { KEYBOARD_LAYOUTS, type KeyboardLayout } from "@/features/layouts/layouts";
import { SOUND_PACK_IDS, type SoundPack } from "@/features/sounds/packs";
import { THEME_IDS, type ThemeId } from "@/features/themes/themes";
import { createStorage, isRecord } from "@/lib/storage";

export const DURATIONS = [15, 30, 60, 120] as const;
export type Duration = (typeof DURATIONS)[number];
export type Settings = ContentChoice & {
  /** Seconds. */
  duration: Duration;
  soundEnabled: boolean;
  soundPack: SoundPack;
  /** 0-100. */
  volume: number;
  mistakeSound: boolean;
  /** Everything but the text steps back while a test runs. */
  focusMode: boolean;
  instantFeedback: boolean;
  /** Accented letters must be typed with their accent; off, "e" counts for "é". */
  exactAccents: boolean;
  showLiveWpm: boolean;
  /** Shows a second caret moving at the pace of your best. */
  ghost: boolean;
  keyboardLayout: KeyboardLayout;
  theme: ThemeId;
};

export const DEFAULT_SETTINGS: Settings = {
  mode: "words",
  difficulty: "medium",
  language: "typescript",
  textLanguage: "en",
  punctuation: false,
  numbers: false,
  textId: null,
  duration: 30,
  soundEnabled: true,
  soundPack: "cream",
  volume: 70,
  mistakeSound: true,
  focusMode: true,
  instantFeedback: true,
  exactAccents: false,
  showLiveWpm: true,
  ghost: false,
  keyboardLayout: "standard",
  theme: "sonic",
};

export const useSettings = create<Settings>()(
  persist(() => DEFAULT_SETTINGS, {
    name: "typesonic:settings",
    version: 2,
    // Version 1 saved focus mode off by default; the redesign turns it on.
    migrate: (saved) => ({ ...(saved as Settings), focusMode: true }),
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
  return {
    mode: oneOf(keysOf(MODES), value.mode, d.mode),
    difficulty: oneOf(keysOf(DIFFICULTIES), value.difficulty, d.difficulty),
    language: oneOf(keysOf(LANGUAGES), value.language, d.language),
    textLanguage: oneOf(keysOf(TEXT_LANGUAGES), value.textLanguage, d.textLanguage),
    punctuation: oneOf([true, false], value.punctuation, d.punctuation),
    numbers: oneOf([true, false], value.numbers, d.numbers),
    textId: typeof value.textId === "string" ? value.textId : d.textId,
    duration: oneOf(DURATIONS, value.duration, d.duration),
    soundEnabled: oneOf([true, false], value.soundEnabled, d.soundEnabled),
    soundPack: oneOf(SOUND_PACK_IDS, value.soundPack, d.soundPack),
    volume: percent(value.volume, d.volume),
    mistakeSound: oneOf([true, false], value.mistakeSound, d.mistakeSound),
    focusMode: oneOf([true, false], value.focusMode, d.focusMode),
    showLiveWpm: oneOf([true, false], value.showLiveWpm, d.showLiveWpm),
    ghost: oneOf([true, false], value.ghost, d.ghost),
    exactAccents: oneOf([true, false], value.exactAccents, d.exactAccents),
    instantFeedback: oneOf(
      [true, false],
      value.instantFeedback,
      d.instantFeedback
    ),
    keyboardLayout: oneOf(
      keysOf(KEYBOARD_LAYOUTS),
      value.keyboardLayout,
      d.keyboardLayout
    ),
    // Themes from before the redesign fall back to the default.
    theme: oneOf(THEME_IDS, value.theme, d.theme),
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

function keysOf<K extends string>(record: Record<K, unknown>): K[] {
  return Object.keys(record) as K[];
}
