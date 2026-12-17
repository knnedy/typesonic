export const KEYBOARD_LAYOUTS = {
  standard: "Same as my keyboard",
  dvorak: "Dvorak",
  colemak: "Colemak",
  workman: "Workman",
} as const;

export type KeyboardLayout = keyof typeof KEYBOARD_LAYOUTS;

// Physical keys of a US keyboard, row by row. Each layout lists its
// characters in the same order.
const CODES = [
  "Backquote Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 Minus Equal",
  "KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP BracketLeft BracketRight Backslash",
  "KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon Quote",
  "KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma Period Slash",
].flatMap((row) => row.split(" "));

const ROWS: Record<KeyboardLayout, string[]> = {
  standard: ["`1234567890-=", "qwertyuiop[]\\", "asdfghjkl;'", "zxcvbnm,./"],
  dvorak: ["`1234567890[]", "',.pyfgcrl/=\\", "aoeuidhtns-", ";qjkxbmwvz"],
  colemak: ["`1234567890-=", "qwfpgjluy;[]\\", "arstdhneio'", "zxcvbkm,./"],
  workman: ["`1234567890-=", "qdrwbjfup;[]\\", "ashtgyneoi'", "zxmcvkl,./"],
};

const SYMBOLS = "`1234567890-=[]\\;',./";
const SHIFTED = '~!@#$%^&*()_+{}|:"<>?';

/** The character a key types in the layout, or null to leave it alone. */
export function remapKey(
  layout: KeyboardLayout,
  event: Pick<KeyboardEvent, "code" | "shiftKey" | "getModifierState">
): string | null {
  if (layout === "standard") return null;
  const char = ROWS[layout].join("")[CODES.indexOf(event.code)];
  if (!char) return null;

  const capsLock = /[a-z]/.test(char) && event.getModifierState("CapsLock");
  return event.shiftKey !== capsLock ? shifted(char) : char;
}

/** The keys of a US keyboard, row by row, as [plain, with Shift]. */
export function keyboardRows(layout: KeyboardLayout): [string, string][][] {
  return ROWS[layout].map((row) =>
    row.split("").map((char) => [char, shifted(char)])
  );
}

function shifted(char: string): string {
  const symbol = SYMBOLS.indexOf(char);
  return symbol >= 0 ? SHIFTED[symbol] : char.toUpperCase();
}
