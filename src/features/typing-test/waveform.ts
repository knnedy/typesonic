import type { Keystroke } from "@/engine";

export type Bar = {
  /** Which keystroke it stands for, so each bar keeps its identity. */
  id: number;
  /** 0-1: how quickly the key followed the one before. */
  height: number;
  wrong: boolean;
};

/** A gap this short fills the bar; one five times as long is a fifth. */
const FASTEST_MS = 50;
const LOWEST = 0.1;

/** The last `count` typed characters, as bars of a sound wave. */
export function toBars(keystrokes: readonly Keystroke[], count: number): Bar[] {
  const bars: Bar[] = [];
  let previous: number | null = null;
  keystrokes.forEach((stroke, id) => {
    if (stroke.kind !== "insert") return;
    const gap = previous === null ? Infinity : stroke.at - previous;
    previous = stroke.at;
    // Characters entered together, like pasted indentation, repeat the last bar.
    const height =
      gap === 0 && bars.length
        ? bars[bars.length - 1].height
        : Math.min(Math.max(FASTEST_MS / gap, LOWEST), 1);
    bars.push({ id, height, wrong: !stroke.correct });
  });
  return bars.slice(-count);
}
