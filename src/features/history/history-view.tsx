"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { Trash2 } from "lucide-react";
import { DataTable } from "@/components/data-table";
import { LineChart } from "@/components/line-chart";
import { Stat } from "@/components/stat";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useContentLabel } from "@/features/content/texts-store";
import { KeyboardHeatmap } from "./keyboard-heatmap";
import { deleteEntry, useHistory, type HistoryEntry } from "./history-store";
import {
  filterEntries,
  movingAverage,
  ranToTheEnd,
  summarize,
} from "./summary";

const ALL = "all";
const PAGE = 20;
const TREND = 10;

export function HistoryView() {
  const contentLabel = useContentLabel();
  const { entries, bests } = useHistory();
  const [content, setContent] = useState(ALL);
  const [duration, setDuration] = useState(ALL);
  // Saved results only exist in the browser, so don't flash the empty state.
  const loaded = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  if (!loaded) return <Heading />;

  if (entries.length === 0) {
    return (
      <section className="space-y-4">
        <Heading />
        <p className="text-muted-foreground">
          No results yet. Finish a test and it will show up here.
        </p>
        <Link href="/" className={buttonVariants()}>
          Take a test
        </Link>
      </section>
    );
  }

  const shown = filterEntries(entries, {
    content: content === ALL ? null : content,
    duration: duration === ALL ? null : Number(duration),
  });
  const contents = [...new Set(entries.map((e) => e.content))].sort();
  const durations = [...new Set(entries.map((e) => e.duration))].sort(
    (a, b) => a - b
  );

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Heading />
        <div className="flex flex-wrap gap-2">
          <FilterSelect
            label="Content"
            value={content}
            onChange={setContent}
            options={{
              [ALL]: "All content",
              ...Object.fromEntries(contents.map((c) => [c, contentLabel(c)])),
            }}
          />
          <FilterSelect
            label="Length"
            value={duration}
            onChange={setDuration}
            options={{
              [ALL]: "All lengths",
              ...Object.fromEntries(durations.map((d) => [`${d}`, `${d}s`])),
            }}
          />
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="text-muted-foreground">No results match these filters.</p>
      ) : (
        <>
          <Numbers entries={shown} />
          <Progress entries={shown} />
          {/* A new filter starts again at the first page. */}
          <TestList key={`${content} ${duration}`} entries={shown} />
        </>
      )}
      <KeyboardHeatmap />
      <Bests bests={bests} />
    </div>
  );
}

const Heading = () => <h1 className="text-3xl font-semibold">History</h1>;

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Record<string, string>;
  onChange: (value: string) => void;
}) {
  // Numeric keys would be moved to the front.
  const items = Object.entries(options).sort(
    ([a], [b]) => Number(b === ALL) - Number(a === ALL)
  );
  return (
    <Select
      value={value}
      items={options}
      onValueChange={(next) => next && onChange(next)}>
      <SelectTrigger aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map(([key, name]) => (
          <SelectItem key={key} value={key}>
            {name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function Numbers({ entries }: { entries: HistoryEntry[] }) {
  const { tests, minutes, best, wpm, accuracy } = summarize(entries);
  const round = (value: number | null, unit = "") =>
    value === null ? "–" : `${Math.round(value)}${unit}`;
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-5">
      <Stat label="Average WPM" value={round(wpm)} detail="Last 10 full tests" />
      <Stat
        label="Accuracy"
        value={round(accuracy, "%")}
        detail="Last 10 full tests"
      />
      <Stat label="Best WPM" value={round(best)} detail="Full tests only" />
      <Stat label="Tests" value={tests} />
      <Stat label="Minutes typed" value={Math.round(minutes)} />
    </dl>
  );
}

function Progress({ entries }: { entries: HistoryEntry[] }) {
  const full = entries.filter(ranToTheEnd).reverse();
  if (full.length < 2) {
    return (
      <p className="text-sm text-muted-foreground">
        Finish two full tests to see your progress as a chart.
      </p>
    );
  }
  const positions = full.map((_, i) => i);
  const label = (i: number) => format(new Date(full[i].date), "MMM d, HH:mm");
  const chart = (title: string, values: number[], unit: string) => (
    <LineChart
      title={title}
      positions={positions}
      label={label}
      labelName="Test"
      unit={unit}
      range={unit === "%" ? [Math.min(...values, 90), 100] : undefined}
      series={[
        { name: "Each test", values, tone: "context", shape: "dots" },
        {
          name: `Average of ${TREND}`,
          values: movingAverage(values, TREND),
          tone: "main",
          shape: "line",
        },
      ]}
    />
  );
  return (
    <div className="grid gap-10 lg:grid-cols-2">
      {chart("Speed (WPM)", full.map((e) => e.wpm), " WPM")}
      {chart("Accuracy (%)", full.map((e) => e.accuracy), "%")}
    </div>
  );
}

function TestList({ entries }: { entries: HistoryEntry[] }) {
  const contentLabel = useContentLabel();
  const [count, setCount] = useState(PAGE);
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Tests</h2>
      <DataTable
        columns={[
          { name: "Date" },
          { name: "Content" },
          { name: "WPM", numeric: true },
          { name: "Raw", numeric: true, wide: true },
          { name: "Accuracy", numeric: true },
          { name: "Consistency", numeric: true, wide: true },
          { name: "Length", numeric: true },
          { name: "Delete", hidden: true },
        ]}
        rows={entries.slice(0, count).map((entry) => {
          const date = format(new Date(entry.date), "MMM d, yyyy HH:mm");
          return {
            key: entry.id,
            cells: [
              date,
              contentLabel(entry.content),
              <span key="wpm" className="font-semibold">
                {Math.round(entry.wpm)}
              </span>,
              Math.round(entry.rawWpm),
              `${Math.round(entry.accuracy)}%`,
              entry.consistency === null
                ? "–"
                : `${Math.round(entry.consistency)}%`,
              ranToTheEnd(entry)
                ? `${entry.duration}s`
                : `${Math.round(entry.elapsedMs / 1000)} of ${entry.duration}s`,
              <Button
                key="delete"
                variant="ghost"
                size="icon-sm"
                className="-my-1.5 align-middle text-muted-foreground hover:text-destructive"
                aria-label={`Delete the test from ${date}`}
                onClick={() => deleteEntry(entry.id)}>
                <Trash2 />
              </Button>,
            ],
          };
        })}
      />
      {entries.length > count && (
        <Button variant="outline" onClick={() => setCount(count + PAGE)}>
          Show more
        </Button>
      )}
    </section>
  );
}

function Bests({ bests }: { bests: Record<string, number> }) {
  const contentLabel = useContentLabel();
  const rows = Object.entries(bests).sort(([a], [b]) =>
    a.localeCompare(b, "en", { numeric: true })
  );
  if (rows.length === 0) return null;
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Personal bests</h2>
      <DataTable
        columns={[
          { name: "Content" },
          { name: "Length", numeric: true },
          { name: "WPM", numeric: true },
        ]}
        rows={rows.map(([kind, wpm]) => {
          const split = kind.lastIndexOf("-");
          return {
            key: kind,
            cells: [
              contentLabel(kind.slice(0, split)),
              `${kind.slice(split + 1)}s`,
              <span key="wpm" className="font-semibold">
                {Math.round(wpm)}
              </span>,
            ],
          };
        })}
      />
    </section>
  );
}
