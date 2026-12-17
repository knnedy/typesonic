import { isIndent, type Session } from "./session";

const CHARS_PER_WORD = 5;
/** Seconds averaged for raw speed, so single pauses don't dominate. */
const RAW_WINDOW = 3;

export type TimelinePoint = {
  /** Seconds since the first keystroke. */
  at: number;
  /** Speed so far, counting correct characters only. */
  wpm: number;
  /** Speed around this moment, mistakes included. */
  rawWpm: number;
  /** Wrong characters typed in the second before this point. */
  mistakes: number;
};

/** How a finished test went, second by second. Ends on the final WPM. */
export function getTimeline(session: Session): TimelinePoint[] {
  const elapsedMs = session.elapsedMs ?? 0;
  const times: number[] = [];
  for (let at = 1000; at < elapsedMs - 250; at += 1000) times.push(at);
  if (elapsedMs > 0) times.push(elapsedMs);

  const typed = session.keystrokes.filter((k) => k.kind === "insert");
  const right = new Map<number, boolean>();
  let next = 0;
  let previous = 0;

  return times.map((until) => {
    while (next < session.keystrokes.length) {
      const key = session.keystrokes[next];
      if (key.at > until) break;
      if (key.kind === "delete") right.delete(key.index);
      else right.set(key.index, key.correct);
      next++;
    }
    const correct = [...right.values()].filter(Boolean).length;
    const from = Math.max(until - RAW_WINDOW * 1000, 0);
    const recent = typed.filter((k) => inside(k.at, from, until)).length;
    const point = {
      at: until / 1000,
      wpm: perMinute(correct, until),
      rawWpm: perMinute(recent, until - from),
      mistakes: typed.filter(
        (k) => !k.correct && inside(k.at, previous, until)
      ).length,
    };
    previous = until;
    return point;
  });
}

/** Correct characters after each full second, to race against later. */
export function getPace(timeline: TimelinePoint[]): number[] {
  return timeline
    .filter(({ at }) => Number.isInteger(at))
    .map(({ at, wpm }) => Math.round((wpm * CHARS_PER_WORD * at) / 60));
}

/** Where in the text someone typing at this pace would be. */
export function ghostIndex(
  pace: number[],
  text: string,
  elapsedMs: number
): number {
  const seconds = Math.min(elapsedMs / 1000, pace.length);
  const whole = Math.floor(seconds);
  const before = pace[whole - 1] ?? 0;
  const after = pace[whole] ?? before;
  let left = Math.floor(before + (after - before) * (seconds - whole));
  let index = 0;
  while (index < text.length && (left > 0 || isIndent(text, index))) {
    if (!isIndent(text, index)) left--;
    index++;
  }
  return index;
}

/** A key's totals: typed, missed, timed and the milliseconds for those timed. */
export type KeyStats = Record<string, [number, number, number, number]>;

/** Longer gaps are breaks, not slow keys. */
const PAUSE_MS = 2000;

/** Totals per character that should have been typed. */
export function getKeyStats({ keystrokes, text }: Session): KeyStats {
  const stats: KeyStats = {};
  keystrokes.forEach((key, i) => {
    if (key.kind !== "insert" || isIndent(text, key.index)) return;
    const total = (stats[text[key.index]] ??= [0, 0, 0, 0]);
    total[0]++;
    if (!key.correct) {
      total[1]++;
      return;
    }
    // Only time keys that follow another correct one without a correction.
    const before = keystrokes[i - 1];
    if (before?.kind !== "insert" || !before.correct) return;
    const gap = key.at - before.at;
    if (gap > PAUSE_MS) return;
    total[2]++;
    total[3] += Math.round(gap);
  });
  return stats;
}

const inside = (at: number, from: number, until: number) =>
  at <= until && (at > from || (from === 0 && at === 0));

const perMinute = (characters: number, ms: number) =>
  Math.round((characters / CHARS_PER_WORD / (ms / 60_000)) * 10) / 10;
