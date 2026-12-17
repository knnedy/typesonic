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
};

export function createSession(options: {
  text: string;
  durationMs: number;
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

  const input = plainText(value).slice(0, current.text.length);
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

/** Phones turn straight quotes into curly ones, which no text here uses. */
function plainText(value: string): string {
  return value
    .replace(/\r\n?/g, "\n")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\u00a0/g, " ");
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
    keystrokes.push({ at, kind: "delete", index });
  }
  for (let index = same; index < after.length; index++) {
    const char = after[index];
    const correct = char === text[index];
    keystrokes.push({ at, kind: "insert", index, char, correct });
  }
  return keystrokes;
}
