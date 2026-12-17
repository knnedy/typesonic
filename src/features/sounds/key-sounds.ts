import { useEffect } from "react";
import { useSettings } from "@/features/settings/settings-store";
import { loadPack, playMistake, pressKey, releaseKey } from "./player";

type Key = Pick<KeyboardEvent, "code" | "repeat">;

let heardKey = false;

export function soundKeyDown(event: Key) {
  if (!useSettings.getState().soundEnabled) return;
  // A held key makes one sound, like a real switch.
  heardKey = event.repeat || pressKey(event.code);
}

export function soundKeyUp(event: Key) {
  if (useSettings.getState().soundEnabled) releaseKey(event.code);
}

/** Call after each change to the text. */
export function soundTyped(wasMistake: boolean) {
  const { soundEnabled, mistakeSound } = useSettings.getState();
  if (!soundEnabled) return;
  // On-screen keyboards don't report which key was pressed.
  if (!heardKey) pressKey("KeyG");
  heardKey = false;
  if (wasMistake && mistakeSound) playMistake();
}

/** Keeps the chosen pack ready to play. */
export function useSoundPack() {
  const { soundEnabled, soundPack } = useSettings();

  useEffect(() => {
    // The first render after a page load has defaults, not the saved settings.
    const saved = useSettings.getState();
    if (!saved.soundEnabled) return;
    loadPack(saved.soundPack).catch((error) =>
      console.warn("Could not load key sounds:", error)
    );
  }, [soundEnabled, soundPack]);
}
