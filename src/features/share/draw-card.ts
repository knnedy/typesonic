import type { TimelinePoint } from "@/engine";
import { testName, type ShareableResult } from "./share-text";

export type CardResult = ShareableResult & {
  rawWpm: number;
  consistency: number | null;
  mistakes: number;
  isNewBest: boolean;
  timeline: TimelinePoint[];
};

type CardTheme = {
  background: string;
  foreground: string;
  muted: string;
  accent: string;
  mistake: string;
  uiFont: string;
  typeFont: string;
};

export const CARD = { width: 1200, height: 630 };
const PAD = 72;

/** The current theme's colours and fonts, as the page shows them. */
function readTheme(): CardTheme {
  const css = getComputedStyle(document.documentElement);
  const token = (name: string) => css.getPropertyValue(name).trim();
  const probe = document.createElement("span");
  probe.className = "font-type";
  document.body.append(probe);
  const typeFont = getComputedStyle(probe).fontFamily;
  probe.remove();
  return {
    background: token("--background"),
    foreground: token("--foreground"),
    muted: token("--muted-foreground"),
    accent: token("--sonic"),
    mistake: token("--mistake"),
    uiFont: getComputedStyle(document.body).fontFamily,
    typeFont,
  };
}

/** Draws the result card at twice its size, for sharp text when shared. */
export async function drawCard(result: CardResult, date = new Date()) {
  const theme = readTheme();
  // Best effort: a fallback face that can't load must not stop the card.
  await Promise.allSettled([
    document.fonts.load(`600 100px ${theme.uiFont}`),
    document.fonts.load(`400 100px ${theme.uiFont}`),
    document.fonts.load(`400 100px ${theme.typeFont}`),
  ]);
  const canvas = document.createElement("canvas");
  canvas.width = CARD.width * 2;
  canvas.height = CARD.height * 2;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(2, 2);
  ctx.fillStyle = theme.background;
  ctx.fillRect(0, 0, CARD.width, CARD.height);

  const text = (
    value: string,
    x: number,
    y: number,
    font: string,
    color: string,
    align: CanvasTextAlign = "left"
  ) => {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(value, x, y);
    return ctx.measureText(value).width;
  };
  const ui = (size: number, weight = 400) =>
    `${weight} ${size}px ${theme.uiFont}`;

  // The mark and name, and the date.
  drawMark(ctx, PAD, 56, 40, theme);
  text("TypeSonic", PAD + 54, 86, ui(30, 600), theme.foreground);
  text(
    new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(date),
    CARD.width - PAD,
    86,
    ui(24),
    theme.muted,
    "right"
  );

  // The headline: speed, then accuracy and the details.
  ctx.letterSpacing = "-8px";
  const wpm = `${Math.round(result.wpm)}`;
  const wide = text(wpm, PAD - 8, 360, ui(230, 600), theme.accent);
  ctx.letterSpacing = "0px";
  text("wpm", PAD + wide + 4, 360, ui(36, 500), theme.muted);

  const right = 740;
  text(`${Math.round(result.accuracy)}%`, right, 232, ui(84, 600), theme.foreground);
  text("accuracy", right, 268, ui(22), theme.muted);
  const details: [string, string][] = [
    ["raw", `${Math.round(result.rawWpm)}`],
    [
      "consistency",
      result.consistency === null ? "–" : `${Math.round(result.consistency)}%`,
    ],
    ["mistakes", `${result.mistakes}`],
  ];
  details.forEach(([label, value], i) => {
    const x = right + i * 130;
    text(value, x, 336, ui(36, 600), theme.foreground);
    text(label, x, 364, ui(19), theme.muted);
  });

  drawSpeed(ctx, result.timeline, theme);

  // What was typed, and where.
  const footer = CARD.height - 56;
  let x = PAD;
  if (result.isNewBest) {
    x += text("New personal best", x, footer, ui(22, 600), theme.accent) + 20;
  }
  text(testName(result), x, footer, ui(22), theme.muted);
  text("typesonic.vercel.app", CARD.width - PAD, footer, ui(22), theme.muted, "right");

  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("No image"))),
      "image/png"
    )
  );
}

/** One wave, then the caret, as in `Mark`. */
function drawMark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  theme: CardTheme
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 32, size / 32);
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.strokeStyle = theme.foreground;
  ctx.stroke(new Path2D("M3 16c2.2-9 6.3-9 8.5 0s6.3 9 8.5 0"));
  ctx.strokeStyle = theme.accent;
  ctx.stroke(new Path2D("M26.5 5.5v21"));
  ctx.restore();
}

const BARS = 64;

/** Speed through the test as waveform bars; stretches with mistakes in red. */
function drawSpeed(
  ctx: CanvasRenderingContext2D,
  timeline: TimelinePoint[],
  theme: CardTheme
) {
  if (timeline.length < 2) return;
  const top = 420;
  const height = 96;
  const step = (CARD.width - PAD * 2) / BARS;
  const bar = step * 0.5;
  const highest = Math.max(...timeline.map((point) => point.rawWpm), 1);
  // The same number of bars for every test length, each over its stretch.
  for (let i = 0; i < BARS; i++) {
    const from = Math.floor((i / BARS) * timeline.length);
    const to = Math.max(from + 1, Math.floor(((i + 1) / BARS) * timeline.length));
    const stretch = timeline.slice(from, to);
    const speed = Math.max(...stretch.map((point) => point.rawWpm));
    const h = Math.max(bar, (speed / highest) * height);
    ctx.fillStyle = stretch.some((point) => point.mistakes > 0)
      ? theme.mistake
      : theme.accent;
    ctx.beginPath();
    ctx.roundRect(PAD + i * step, top + height - h, bar, h, bar / 2);
    ctx.fill();
  }
}
