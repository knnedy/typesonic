import { useState } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  MIN_PRESSES,
  summarizeKey,
  type KeySummary,
} from "@/features/content/weak-keys";
import { keyboardRows } from "@/features/layouts/layouts";
import { useSettings } from "@/features/settings/settings-store";
import { cn } from "@/lib/utils";
import { useKeyStats } from "./key-stats-store";

type Measure = "accuracy" | "speed";
type Key = { name: string; summary: KeySummary | null };

const ROW_INDENT = ["", "pl-[4%]", "pl-[6%]", "pl-[9%]"];
// Best to worst. Ink is chosen per step so it stays readable.
const STEPS = [
  "bg-heat-1 text-black dark:text-white",
  "bg-heat-2 text-black dark:text-white",
  "bg-heat-3 text-black",
  "bg-heat-4 text-white dark:text-black",
  "bg-heat-5 text-white dark:text-black",
];
const MEASURES: Record<
  Measure,
  { limits: number[]; best: string; worst: string }
> = {
  // Each key falls in the first step whose limit it meets.
  accuracy: { limits: [98, 96, 93, 88], best: "98% or more", worst: "Under 88%" },
  speed: { limits: [120, 160, 210, 280], best: "120 ms or less", worst: "Over 280 ms" },
};

export function KeyboardHeatmap() {
  const keys = useKeyStats((s) => s.keys);
  const layout = useSettings((s) => s.keyboardLayout);
  const [measure, setMeasure] = useState<Measure>("accuracy");
  const [picked, setPicked] = useState<Key | null>(null);

  const rows = keyboardRows(layout).map((row) =>
    row.map(
      ([plain, shift]): Key => ({
        name: /[a-z]/.test(plain) ? plain.toUpperCase() : plain,
        summary: summarizeKey(keys, [plain, shift]),
      })
    )
  );
  const known = rows
    .flat()
    .filter((key) => key.summary && key.summary.typed >= MIN_PRESSES);
  const { best, worst } = MEASURES[measure];

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-semibold">Your keys</h2>
        <Tabs
          value={measure}
          onValueChange={(value: Measure) => setMeasure(value)}>
          <TabsList aria-label="Colour keys by">
            <TabsTrigger value="accuracy">Accuracy</TabsTrigger>
            <TabsTrigger value="speed">Speed</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      {known.length === 0 ? (
        <p className="text-muted-foreground">
          Type a few more tests to see how you do on each key.
        </p>
      ) : (
        <>
          <div
            aria-hidden
            className="max-w-2xl space-y-1"
            onPointerLeave={() => setPicked(null)}>
            {rows.map((row, i) => (
              <div key={i} className={cn("flex gap-1", ROW_INDENT[i])}>
                {row.map((key) => (
                  <span
                    key={key.name}
                    onPointerEnter={() => setPicked(key)}
                    onPointerDown={() => setPicked(key)}
                    className={cn(
                      "flex h-9 max-w-12 min-w-0 flex-1 items-center justify-center rounded-md font-mono text-sm sm:h-11",
                      stepClass(key, measure)
                    )}>
                    {key.name}
                  </span>
                ))}
              </div>
            ))}
          </div>
          <div className="flex min-h-5 flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-2">
              {best}
              <span aria-hidden className="flex gap-0.5">
                {STEPS.map((step) => (
                  <span key={step} className={cn("h-3 w-5 rounded-sm", step)} />
                ))}
              </span>
              {worst}
            </span>
            <span aria-hidden>{picked ? describe(picked) : "Point at a key for details"}</span>
          </div>
          <KeyTable keys={known} />
        </>
      )}
    </section>
  );
}

function stepClass({ summary }: Key, measure: Measure): string {
  const value = measure === "accuracy" ? summary?.accuracy : summary?.ms;
  if (!summary || summary.typed < MIN_PRESSES || value == null) {
    return "border border-dashed text-muted-foreground";
  }
  const step = MEASURES[measure].limits.findIndex((limit) =>
    measure === "accuracy" ? value >= limit : value <= limit
  );
  return STEPS[step === -1 ? STEPS.length - 1 : step];
}

function describe({ name, summary }: Key): string {
  if (!summary) return `${name}: not typed yet`;
  const { typed, accuracy, ms } = summary;
  return [
    `${name}: ${Math.round(accuracy)}% accurate`,
    ms !== null && `${Math.round(ms)} ms`,
    `typed ${typed} ${typed === 1 ? "time" : "times"}`,
  ]
    .filter(Boolean)
    .join(", ");
}

function KeyTable({ keys }: { keys: Key[] }) {
  const sorted = [...keys].sort(
    (a, b) => a.summary!.accuracy - b.summary!.accuracy
  );
  return (
    <details className="text-sm">
      <summary className="w-fit cursor-pointer text-muted-foreground hover:text-foreground">
        Show as a table
      </summary>
      <div className="mt-2 max-h-60 max-w-2xl overflow-auto rounded-md border">
        <table className="w-full text-left tabular-nums">
          <thead className="sticky top-0 bg-background">
            <tr>
              {["Key", "Accuracy", "Speed", "Typed"].map((name) => (
                <th key={name} className="px-3 py-1.5 font-medium">
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map(({ name, summary }) => (
              <tr key={name} className="border-t">
                <td className="px-3 py-1.5 font-mono">{name}</td>
                <td className="px-3 py-1.5">{Math.round(summary!.accuracy)}%</td>
                <td className="px-3 py-1.5">
                  {summary!.ms === null ? "–" : `${Math.round(summary!.ms)} ms`}
                </td>
                <td className="px-3 py-1.5">{summary!.typed}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
