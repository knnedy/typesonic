"use client";

import {
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { cn } from "@/lib/utils";

type Tone = "main" | "context";

export type Series = {
  name: string;
  values: number[];
  tone: Tone;
  /** Dots suit separate results, lines suit a trend. */
  shape: "line" | "dots";
};

type LineChartProps = {
  title: string;
  /** Position of each value; any increasing numbers. */
  positions: number[];
  /** Names a position on the axis, in the tooltip and in the table. */
  label: (index: number) => string;
  /** Heading of the first table column. */
  labelName: string;
  series: Series[];
  unit: string;
  /** Crosses along the bottom, with how many of something happened there. */
  marks?: { name: string; counts: number[] };
  /** Leave out to start the axis at zero and fit the highest value. */
  range?: [number, number];
};

const HEIGHT = 200;
const MARGIN = { top: 12, right: 12, bottom: 24, left: 36 };
const STROKE: Record<Tone, string> = {
  main: "stroke-chart-1",
  context: "stroke-chart-2",
};
const FILL: Record<Tone, string> = {
  main: "fill-chart-1",
  context: "fill-chart-2",
};

export function LineChart({
  title,
  positions,
  label,
  labelName,
  series,
  unit,
  marks,
  range,
}: LineChartProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState<number | null>(null);

  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const measure = () => setWidth(frame.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  const last = positions.length - 1;
  const ticks = niceTicks(
    range ?? [0, Math.max(...series.flatMap((s) => s.values), 1)]
  );
  const [low, high] = [ticks[0], ticks[ticks.length - 1]];
  const right = Math.max(width - MARGIN.right, MARGIN.left + 1);
  const bottom = HEIGHT - MARGIN.bottom;
  const span = positions[last] - positions[0] || 1;
  const x = (index: number) =>
    last === 0
      ? (MARGIN.left + right) / 2
      : MARGIN.left +
        ((positions[index] - positions[0]) / span) * (right - MARGIN.left);
  const y = (value: number) =>
    bottom -
    ((Math.min(Math.max(value, low), high) - low) / (high - low)) *
      (bottom - MARGIN.top);

  const follow = (event: PointerEvent<SVGSVGElement>) => {
    const at = event.clientX - event.currentTarget.getBoundingClientRect().left;
    let nearest = 0;
    for (let i = 1; i <= last; i++) {
      if (Math.abs(x(i) - at) < Math.abs(x(nearest) - at)) nearest = i;
    }
    setActive(nearest);
  };
  const step = (event: KeyboardEvent) => {
    const move = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!move) return;
    event.preventDefault();
    setActive((now) => Math.min(Math.max((now ?? last) + move, 0), last));
  };
  // Keeps the tooltip inside a narrow chart.
  const roomLeft = Math.max(width - 200, 0);
  // Another filter can leave fewer points than the one last pointed at.
  const shown = active !== null && active <= last ? active : null;

  return (
    <figure className="space-y-2">
      <figcaption className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm">
        <span className="font-medium">{title}</span>
        {(series.length > 1 || marks) && (
          <span className="flex flex-wrap gap-4 text-muted-foreground">
            {series.map((s) => (
              <span key={s.name} className="flex items-center gap-1.5">
                <Key tone={s.tone} shape={s.shape} />
                {s.name}
              </span>
            ))}
            {marks && (
              <span className="flex items-center gap-1.5">
                <svg width="10" height="10" aria-hidden>
                  <Cross x={5} y={5} />
                </svg>
                {marks.name}
              </span>
            )}
          </span>
        )}
      </figcaption>

      <div ref={frameRef} className="relative" style={{ height: HEIGHT }}>
        {width > 0 && (
          <svg
            width={width}
            height={HEIGHT}
            role="img"
            aria-label={`${title}. Use the left and right arrow keys to read values, or open the table below.`}
            tabIndex={0}
            className="touch-pan-y rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            onPointerMove={follow}
            onPointerDown={follow}
            onPointerLeave={() => setActive(null)}
            onKeyDown={step}
            onBlur={() => setActive(null)}>
            {ticks.map((tick) => (
              <g key={tick}>
                <line
                  x1={MARGIN.left}
                  x2={right}
                  y1={y(tick)}
                  y2={y(tick)}
                  className="stroke-border"
                />
                <text
                  x={MARGIN.left - 8}
                  y={y(tick)}
                  dy="0.32em"
                  textAnchor="end"
                  className="fill-muted-foreground text-xs tabular-nums">
                  {tick}
                </text>
              </g>
            ))}
            {[...new Set([0, last])].map((index) => (
              <text
                key={index}
                x={x(index)}
                y={HEIGHT - 4}
                textAnchor={last === 0 ? "middle" : index === 0 ? "start" : "end"}
                className="fill-muted-foreground text-xs">
                {label(index)}
              </text>
            ))}

            {shown !== null && (
              <line
                x1={x(shown)}
                x2={x(shown)}
                y1={MARGIN.top}
                y2={bottom}
                className="stroke-muted-foreground"
              />
            )}
            {series.map((s) =>
              s.shape === "line" && last > 0 ? (
                <polyline
                  key={s.name}
                  points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(" ")}
                  className={cn("fill-none stroke-2", STROKE[s.tone])}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : (
                s.values.map((v, i) => (
                  <circle
                    key={`${s.name}-${i}`}
                    cx={x(i)}
                    cy={y(v)}
                    r={s.values.length > 60 ? 2 : 4}
                    className={FILL[s.tone]}
                  />
                ))
              )
            )}
            {marks?.counts.map(
              (count, i) =>
                count > 0 && <Cross key={i} x={x(i)} y={bottom - 6} />
            )}
            {shown !== null &&
              series.map((s) => (
                <circle
                  key={s.name}
                  cx={x(shown)}
                  cy={y(s.values[shown])}
                  r={5}
                  className={cn("stroke-background stroke-2", FILL[s.tone])}
                />
              ))}
          </svg>
        )}
        {shown !== null && (
          <div
            className="pointer-events-none absolute top-0 z-10 rounded-md border bg-popover px-3 py-2 text-sm whitespace-nowrap text-popover-foreground shadow-md"
            style={
              x(shown) < width / 2
                ? { left: Math.min(x(shown) + 12, roomLeft) }
                : { right: Math.min(width - x(shown) + 12, roomLeft) }
            }>
            <p className="text-muted-foreground">{label(shown)}</p>
            {series.map((s) => (
              <p key={s.name} className="flex items-center gap-2">
                <Key tone={s.tone} shape="line" />
                <span className="font-semibold tabular-nums">
                  {Math.round(s.values[shown])}
                  {unit}
                </span>
                <span className="text-muted-foreground">{s.name}</span>
              </p>
            ))}
            {marks && marks.counts[shown] > 0 && (
              <p className="flex items-center gap-2">
                <svg width="12" height="10" aria-hidden>
                  <Cross x={6} y={5} />
                </svg>
                <span className="font-semibold">{marks.counts[shown]}</span>
                <span className="text-muted-foreground">{marks.name}</span>
              </p>
            )}
          </div>
        )}
      </div>

      <details className="text-sm">
        <summary className="w-fit cursor-pointer text-muted-foreground hover:text-foreground">
          Show as a table
        </summary>
        <div className="mt-2 max-h-60 overflow-auto rounded-md border">
          <table className="w-full tabular-nums">
            <thead className="sticky top-0 bg-background">
              <tr className="text-left">
                <th className="px-3 py-1.5 font-medium">{labelName}</th>
                {series.map((s) => (
                  <th key={s.name} className="px-3 py-1.5 font-medium">
                    {s.name}
                  </th>
                ))}
                {marks && (
                  <th className="px-3 py-1.5 font-medium">{marks.name}</th>
                )}
              </tr>
            </thead>
            <tbody>
              {positions.map((_, i) => (
                <tr key={i} className="border-t">
                  <td className="px-3 py-1.5">{label(i)}</td>
                  {series.map((s) => (
                    <td key={s.name} className="px-3 py-1.5">
                      {Math.round(s.values[i])}
                      {unit}
                    </td>
                  ))}
                  {marks && <td className="px-3 py-1.5">{marks.counts[i]}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}

function Key({ tone, shape }: { tone: Tone; shape: Series["shape"] }) {
  return (
    <svg width="12" height="10" aria-hidden>
      {shape === "line" ? (
        <line x1="0" x2="12" y1="5" y2="5" className={cn("stroke-2", STROKE[tone])} />
      ) : (
        <circle cx="6" cy="5" r="4" className={FILL[tone]} />
      )}
    </svg>
  );
}

function Cross({ x, y }: { x: number; y: number }) {
  return (
    <path
      d={`M${x - 3.5},${y - 3.5}l7,7m0,-7l-7,7`}
      className="fill-none stroke-chart-3 stroke-2"
      strokeLinecap="round"
    />
  );
}

/** Three to six round numbers that cover the range. */
function niceTicks([low, high]: [number, number]): number[] {
  const rough = Math.max(high - low, 1) / 4;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = Math.max(
    [1, 2, 5, 10].map((n) => n * power).find((n) => n >= rough) ?? power * 10,
    1
  );
  const ticks: number[] = [];
  for (let tick = Math.floor(low / step) * step; ; tick += step) {
    ticks.push(tick);
    if (tick >= high) return ticks;
  }
}
