import { useEffect, useRef, type KeyboardEvent } from "react";
import { useSettings } from "@/features/settings/settings-store";
import { loadPack, playMistake, pressKey, releaseKey } from "./player";

/** Connects the typing field to the sound player. */
export function useKeySounds() {
  const { soundEnabled, soundPack, mistakeSound } = useSettings();
  const heardKey = useRef(false);

  useEffect(() => {
    // The first render after a page load has defaults, not the saved settings.
    const saved = useSettings.getState();
    if (!saved.soundEnabled) return;
    loadPack(saved.soundPack).catch((error) =>
      console.warn("Could not load key sounds:", error)
    );
  }, [soundEnabled, soundPack]);

  return {
    onKeyDown: (event: KeyboardEvent) => {
      if (!soundEnabled) return;
      // A held key makes one sound, like a real switch.
      heardKey.current = event.repeat || pressKey(event.code);
    },
    onKeyUp: (event: KeyboardEvent) => {
      if (soundEnabled) releaseKey(event.code);
    },
    /** Call after each change to the text. */
    onTyped: (wasMistake: boolean) => {
      if (!soundEnabled) return;
      // On-screen keyboards don't report which key was pressed.
      if (!heardKey.current) pressKey("KeyG");
      heardKey.current = false;
      if (wasMistake && mistakeSound) playMistake();
    },
  };
}
