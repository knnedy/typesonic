import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DIFFICULTIES, type Difficulty } from "@/engine";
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
  focusMode: boolean;
  instantFeedback: boolean;
  keyboardLayout: KeyboardLayout;
  theme: CardTheme;
};

export const DEFAULT_SETTINGS: Settings = {
  difficulty: "medium",
  duration: 30,
  soundEnabled: true,
  focusMode: false,
  instantFeedback: true,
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
    focusMode: oneOf([true, false], value.focusMode, d.focusMode),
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
