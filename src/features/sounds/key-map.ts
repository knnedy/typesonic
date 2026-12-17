import type { SampleName } from "./packs";

export type KeySound = {
  press: SampleName;
  release: SampleName;
  /** -1 is left, 1 is right. */
  pan: number;
};

/** Furthest a key is moved to one side; more than this is distracting. */
const MAX_PAN = 0.4;

const ROWS: { press: SampleName; codes: string[] }[] = [
  {
    press: "press-r0",
    codes:
      "Backquote Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 Minus Equal Backspace".split(" "),
  },
  {
    press: "press-r1",
    codes:
      "Tab KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP BracketLeft BracketRight Backslash".split(" "),
  },
  {
    press: "press-r2",
    codes:
      "CapsLock KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon Quote Enter".split(" "),
  },
  {
    press: "press-r3",
    codes:
      "ShiftLeft IntlBackslash KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma Period Slash ShiftRight".split(" "),
  },
  {
    press: "press-r4",
    codes:
      "ControlLeft MetaLeft AltLeft Space AltRight MetaRight ContextMenu ControlRight".split(" "),
  },
];

const BIG_KEYS: Record<string, Partial<KeySound>> = {
  Space: { press: "press-space", release: "release-space", pan: 0 },
  Enter: { press: "press-enter", release: "release-enter" },
  Backspace: { press: "press-backspace", release: "release-backspace" },
};

const KEYS = new Map<string, KeySound>(
  ROWS.flatMap(({ press, codes }) =>
    codes.map((code, i): [string, KeySound] => [
      code,
      {
        press,
        release: "release-generic",
        pan: ((i / (codes.length - 1)) * 2 - 1) * MAX_PAN,
        ...BIG_KEYS[code],
      },
    ])
  )
);

/** Looks up a physical key by its `KeyboardEvent.code`. */
export function getKeySound(code: string): KeySound | null {
  return KEYS.get(code) ?? null;
}
