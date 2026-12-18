import { Trophy } from "lucide-react";
import { LineChart } from "@/components/line-chart";
import type { Source } from "@/features/content/deck";
import { useSession, type Result } from "@/features/typing-test/session-store";
import { cn } from "@/lib/utils";

export function Results({ className }: { className?: string }) {
  const result = useSession((s) => s.result);

  return (
    <>
      <p role="status" className="sr-only">
        {result &&
          `Test finished. ${Math.round(result.wpm)} words per minute, ${Math.round(result.accuracy)}% accuracy.`}
      </p>
      {result && (
        <section
          aria-labelledby="results-heading"
          className={cn(
            "animate-in duration-250 ease-snappy fade-in slide-in-from-bottom-2 motion-reduce:animate-none",
            className
          )}>
          <h2 id="results-heading" className="sr-only">
            Results
          </h2>
          <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-8">
            <Headline result={result} />
            <Details result={result} />
          </div>
          {result.timeline.length > 1 && (
            <div className="mt-12">
              <SpeedChart result={result} />
            </div>
          )}
          <Sources sources={result.sources} />
        </section>
      )}
    </>
  );
}

function Headline({ result }: { result: Result }) {
  return (
    <div>
      <div className="flex items-end gap-10">
        <p className="flex items-baseline gap-2">
          <span className="text-[clamp(4.5rem,11vw,7.5rem)] leading-[0.85] font-semibold tracking-[-0.04em] text-sonic tabular-nums">
            {Math.round(result.wpm)}
          </span>
          <span className="text-lg font-medium text-muted-foreground">wpm</span>
        </p>
        <p className="flex items-baseline gap-1.5">
          <span className="text-[clamp(2.5rem,5vw,3.5rem)] leading-[0.9] font-semibold tracking-[-0.03em] tabular-nums">
            {Math.round(result.accuracy)}%
          </span>
          <span className="text-sm text-muted-foreground">accuracy</span>
        </p>
      </div>
      <BestNote result={result} />
    </div>
  );
}

function BestNote({ result }: { result: Result }) {
  const { wpm, isNewBest, previousBest } = result;
  if (isNewBest) {
    return (
      <p className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-sonic/12 px-3 py-1 text-sm font-medium text-sonic">
        <Trophy className="size-3.5" />
        New personal best
        {previousBest !== null && `, up from ${Math.round(previousBest)}`}
      </p>
    );
  }
  if (previousBest === null) return null;
  const away = Math.round(previousBest - wpm);
  return (
    <p className="mt-5 text-sm text-muted-foreground">
      Personal best {Math.round(previousBest)} wpm
      {away > 0 && `, ${away} away`}
    </p>
  );
}

function Details({ result }: { result: Result }) {
  const rows: [string, string, string][] = [
    ["Raw WPM", `${Math.round(result.rawWpm)}`, "Mistakes included"],
    [
      "Consistency",
      result.consistency === null ? "–" : `${Math.round(result.consistency)}%`,
      "How even your speed was",
    ],
    ["Mistakes", `${result.mistakes}`, `${result.errors} not corrected`],
    [
      "Time",
      `${Math.round(result.elapsedMs / 1000)}s`,
      `${result.correctWords} correct words`,
    ],
  ];
  return (
    <dl className="grid grid-cols-2 gap-x-10 gap-y-5 sm:grid-cols-4">
      {rows.map(([label, value, detail]) => (
        <div key={label} title={detail}>
          <dt className="text-sm text-muted-foreground">{label}</dt>
          <dd className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">
            {value}
          </dd>
          <dd className="sr-only">{detail}</dd>
        </div>
      ))}
    </dl>
  );
}

function SpeedChart({ result: { timeline } }: { result: Result }) {
  return (
    <LineChart
      title="Speed during the test"
      positions={timeline.map((point) => point.at)}
      label={(i) => `${Math.round(timeline[i].at)}s`}
      labelName="Time"
      unit=" WPM"
      series={[
        {
          name: "Raw speed",
          values: timeline.map((point) => point.rawWpm),
          tone: "context",
          shape: "line",
        },
        {
          name: "WPM so far",
          values: timeline.map((point) => point.wpm),
          tone: "main",
          shape: "line",
        },
      ]}
      marks={{
        name: "Mistakes",
        counts: timeline.map((point) => point.mistakes),
      }}
    />
  );
}

function Sources({ sources }: { sources: Source[] }) {
  if (sources.length === 0) return null;
  return (
    <p className="mt-8 text-sm text-muted-foreground">
      From{" "}
      {sources.map(({ title, by, url, license }, i) => (
        <span key={url}>
          {i > 0 && ", "}
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground">
            {title}
          </a>{" "}
          by {by} ({license})
        </span>
      ))}
    </p>
  );
}
