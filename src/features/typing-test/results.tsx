import { Trophy } from "lucide-react";
import { LineChart } from "@/components/line-chart";
import { Stat } from "@/components/stat";
import { CardContent } from "@/components/ui/card";
import type { Source } from "@/features/content/deck";
import { useSession, type Result } from "@/features/typing-test/session-store";

export function Results() {
  const result = useSession((s) => s.result);

  return (
    <>
      <p role="status" className="sr-only">
        {result &&
          `Test finished. ${Math.round(result.wpm)} words per minute, ${Math.round(result.accuracy)}% accuracy.`}
      </p>
      {result && (
        <CardContent className="pb-4">
          <section className="space-y-6 rounded-lg border bg-background p-4 text-foreground sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-semibold">Results</h2>
              <BestNote result={result} />
            </div>
            <Numbers result={result} />
            {result.timeline.length > 1 && <SpeedChart result={result} />}
            <Sources sources={result.sources} />
          </section>
        </CardContent>
      )}
    </>
  );
}

function BestNote({ result }: { result: Result }) {
  const { wpm, isNewBest, previousBest } = result;
  if (isNewBest) {
    return (
      <p className="flex items-center gap-1.5 text-sm font-medium">
        <Trophy className="size-4 text-amber-500" />
        New personal best
        {previousBest !== null && `, up from ${Math.round(previousBest)} WPM`}
      </p>
    );
  }
  if (previousBest === null) return null;
  const away = Math.round(previousBest - wpm);
  return (
    <p className="text-sm text-muted-foreground">
      Personal best {Math.round(previousBest)} WPM
      {away > 0 && `, ${away} away`}
    </p>
  );
}

function Numbers({ result }: { result: Result }) {
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">
      <Stat label="WPM" value={Math.round(result.wpm)} />
      <Stat label="Accuracy" value={`${Math.round(result.accuracy)}%`} />
      <Stat
        label="Raw WPM"
        value={Math.round(result.rawWpm)}
        detail="Mistakes included"
      />
      <Stat
        label="Consistency"
        value={
          result.consistency === null
            ? "–"
            : `${Math.round(result.consistency)}%`
        }
        detail="How even your speed was"
      />
      <Stat
        label="Mistakes"
        value={result.mistakes}
        detail={`${result.errors} not corrected`}
      />
      <Stat
        label="Time"
        value={`${Math.round(result.elapsedMs / 1000)}s`}
        detail={`${result.correctWords} correct words`}
      />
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
    <p className="text-sm text-muted-foreground">
      From{" "}
      {sources.map(({ title, by, url, license }, i) => (
        <span key={url}>
          {i > 0 && ", "}
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-4 hover:text-foreground">
            {title}
          </a>{" "}
          by {by} ({license})
        </span>
      ))}
    </p>
  );
}
