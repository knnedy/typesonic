export type Keystroke =
  | { at: number; kind: "insert"; index: number; char: string; correct: boolean }
  | { at: number; kind: "delete"; index: number };

export type Session = {
  readonly text: string;
  readonly durationMs: number;
  readonly status: "ready" | "running" | "finished";
  readonly input: string;
  readonly keystrokes: readonly Keystroke[];
  /** Clock reading at the first keystroke. */
  readonly startedAt: number | null;
  /** Set once the session is finished. */
  readonly elapsedMs: number | null;
  /** A plain letter counts for an accented one, such as "e" for "é". */
  readonly accentsOptional?: boolean;
};

export function createSession(options: {
  text: string;
  durationMs: number;
  accentsOptional?: boolean;
}): Session {
  return {
    ...options,
    status: "ready",
    input: "",
    keystrokes: [],
    startedAt: null,
    elapsedMs: null,
  };
}

/** Milliseconds since the first keystroke, capped at the time limit. */
export function getElapsedMs(session: Session, now: number): number {
  if (session.elapsedMs !== null) return session.elapsedMs;
  if (session.startedAt === null) return 0;
  return Math.min(Math.max(now - session.startedAt, 0), session.durationMs);
}

export function secondsLeft(session: Session, now: number): number {
  return Math.ceil((session.durationMs - getElapsedMs(session, now)) / 1000);
}

/** Applies the new content of the input field, whatever edit produced it. */
export function type(session: Session, value: string, now: number): Session {
  const current = advance(session, now);
  if (current.status === "finished") return current;

  const typed = plainText(value);
  const input = skipIndent(
    current,
    current.accentsOptional ? withAccents(typed, current.text) : typed
  );
  if (input === current.input) return current;

  const startedAt = current.startedAt ?? now;
  const at = Math.max(now - startedAt, 0);
  const next: Session = {
    ...current,
    status: "running",
    startedAt,
    input,
    keystrokes: [
      ...current.keystrokes,
      ...diff(current.input, input, current.text, at),
    ],
  };
  return input.length === current.text.length ? finish(next, now) : next;
}

/** Adds text to the end, so a fast typist never runs out. */
export function extend(session: Session, more: string): Session {
  if (session.status === "finished" || !more) return session;
  return { ...session, text: session.text + more };
}

/** Whether a character is indentation, which is filled in automatically. */
export function isIndent(text: string, index: number): boolean {
  if (text[index] !== " " && text[index] !== "\n") return false;
  let before = index - 1;
  while (text[before] === " ") before--;
  return text[before] === "\n";
}

/** Like an editor: Enter adds the indentation, Backspace removes it all. */
function skipIndent({ text, input: before }: Session, value: string): string {
  let input = value.slice(0, text.length);
  if (input.length > before.length) {
    while (isIndent(text, input.length)) input += text[input.length];
  } else if (input.length < before.length && isIndent(text, input.length)) {
    let end = input.length;
    while (isIndent(text, end)) end--;
    input = input.slice(0, end);
  }
  return input;
}

/** Phones turn straight quotes into curly ones, which no text here uses. */
function plainText(value: string): string {
  return value
    .replace(/\r\n?/g, "\n")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\u00a0/g, " ");
}

/** Spanish opening marks, which most keyboards don't have. */
const OPENING: Record<string, string> = { "¿": "?", "¡": "!" };

/** The letter without its accent: "é" gives "e". */
export function withoutAccent(char: string): string {
  return OPENING[char] ?? char.normalize("NFD").replace(/\p{M}/gu, "");
}

/** Where a plain letter stands for the text's accented one, uses the text's. */
export function withAccents(input: string, text: string): string {
  let result = "";
  for (let i = 0; i < input.length; i++) {
    const expected = text[i];
    const matches =
      expected !== undefined &&
      input[i] !== expected &&
      withoutAccent(expected) === input[i];
    result += matches ? expected : input[i];
  }
  return result;
}

/** Finishes the session if its time is up; otherwise returns it unchanged. */
export function advance(session: Session, now: number): Session {
  if (session.status !== "running") return session;
  return getElapsedMs(session, now) >= session.durationMs
    ? finish(session, now)
    : session;
}

export function finish(session: Session, now: number): Session {
  if (session.status === "finished") return session;
  return {
    ...session,
    status: "finished",
    elapsedMs: getElapsedMs(session, now),
  };
}

function diff(before: string, after: string, text: string, at: number) {
  let same = 0;
  while (same < before.length && before[same] === after[same]) same++;

  const keystrokes: Keystroke[] = [];
  for (let index = before.length - 1; index >= same; index--) {
    if (!isIndent(text, index)) keystrokes.push({ at, kind: "delete", index });
  }
  for (let index = same; index < after.length; index++) {
    if (isIndent(text, index)) continue;
    const char = after[index];
    const correct = char === text[index];
    keystrokes.push({ at, kind: "insert", index, char, correct });
  }
  return keystrokes;
}
