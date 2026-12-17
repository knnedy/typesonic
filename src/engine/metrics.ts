import { getElapsedMs, isIndent, type Session } from "./session";

const CHARS_PER_WORD = 5;

export type Metrics = {
  /** Correct characters left in the input / 5, per minute. */
  wpm: number;
  /** Every typed character / 5, per minute, mistakes included. */
  rawWpm: number;
  /** Percentage of typed characters that were right the first time. */
  accuracy: number;
  /** 0-100, higher is steadier. Null when the test is too short to tell. */
  consistency: number | null;
  /** Wrong characters left in the input. */
  errors: number;
  /** Wrong characters typed, including corrected ones. */
  mistakes: number;
  correctWords: number;
  elapsedMs: number;
};

/** `now` is only needed to measure a session that is still running. */
export function getMetrics(session: Session, now = 0): Metrics {
  const elapsedMs = getElapsedMs(session, now);
  const typed = session.keystrokes.filter((k) => k.kind === "insert");
  const mistakes = typed.filter((k) => !k.correct).length;

  let correctChars = 0;
  let errors = 0;
  for (let i = 0; i < session.input.length; i++) {
    if (session.input[i] !== session.text[i]) errors++;
    else if (!isIndent(session.text, i)) correctChars++;
  }

  return {
    wpm: perMinute(correctChars / CHARS_PER_WORD, elapsedMs),
    rawWpm: perMinute(typed.length / CHARS_PER_WORD, elapsedMs),
    accuracy: typed.length
      ? round(((typed.length - mistakes) / typed.length) * 100)
      : 0,
    consistency: getConsistency(
      typed.map((k) => k.at),
      elapsedMs
    ),
    errors,
    mistakes,
    correctWords: countCorrectWords(session.text, session.input),
    elapsedMs,
  };
}

function perMinute(count: number, elapsedMs: number): number {
  return elapsedMs > 0 ? round(count / (elapsedMs / 60_000)) : 0;
}

function round(value: number): number {
  return Math.round(value * 10) / 10;
}

/** Maps the spread of characters typed per second onto 0-100. */
function getConsistency(times: number[], elapsedMs: number): number | null {
  const seconds = Math.floor(elapsedMs / 1000);
  if (seconds < 2) return null;

  const counts = new Array<number>(seconds).fill(0);
  for (const at of times) {
    const second = Math.floor(at / 1000);
    if (second < seconds) counts[second]++;
  }
  const mean = counts.reduce((sum, n) => sum + n, 0) / seconds;
  if (mean === 0) return null;

  const variance = counts.reduce((sum, n) => sum + (n - mean) ** 2, 0) / seconds;
  const spread = Math.sqrt(variance) / mean;
  return round(100 * (1 - Math.tanh(spread)));
}

function countCorrectWords(text: string, input: string): number {
  let count = 0;
  for (const { 0: word, index } of text.matchAll(/\S+/g)) {
    const end = index + word.length;
    if (input.length >= end && input.slice(index, end) === word) count++;
  }
  return count;
}
