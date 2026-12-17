import { soundTyped } from "@/features/sounds/key-sounds";
import { typeInput, useSession } from "./session-store";

/** Puts new field content into the test and plays the matching sound. */
export function enterText(value: string) {
  const before = useSession.getState().session?.keystrokes.length ?? 0;
  typeInput(value);
  const keystrokes = useSession.getState().session?.keystrokes ?? [];
  if (keystrokes.length === before) return;
  const last = keystrokes.at(-1);
  soundTyped(last?.kind === "insert" && !last.correct);
}

/** Types one character at the end. */
export function enterCharacter(char: string) {
  enterText((useSession.getState().session?.input ?? "") + char);
}
