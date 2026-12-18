import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Key } from "@/components/key";
import { buttonVariants } from "@/components/ui/button";
import { pageMetadata } from "@/lib/site";
import { cn } from "@/lib/utils";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description:
    "What TypeSonic does: real books, quotes and code to type, recorded keyboard sounds, a per-key heatmap and practice on your weakest keys. Free, with no account.",
  path: "/about",
});

const PILLARS = [
  {
    title: "It feels good to type",
    text: "Recorded mechanical keyboards, a caret that glides to the next letter, and a page that steps back while you type.",
    facts: [
      "Four recorded keyboards",
      "Eight themes, each with its own fonts",
      "Light and dark",
    ],
  },
  {
    title: "Real things to type",
    text: "Passages from books and Wikipedia, quotes and real code, not only word lists. Every passage names its source.",
    facts: [
      "4,500 prose passages in three levels",
      "1,850 quotes",
      "3,200 code snippets in six languages",
      "Your own texts",
    ],
  },
  {
    title: "See how to get better",
    text: "A score tells you how you did. TypeSonic also shows where you lose time, then lets you practise exactly that.",
    facts: [
      "A heatmap of every key",
      "Practice on your weakest keys",
      "Race the ghost of your best",
      "Progress charts and personal bests",
    ],
  },
  {
    title: "No account",
    text: "Nothing to sign up for. Your results stay in this browser, and a backup file moves them to another device.",
    facts: ["Works on the first key", "Export and import", "Delete it all any time"],
  },
];

// A made-up stretch of keystrokes for the sample's waveform.
const BARS = Array.from(
  { length: 40 },
  (_, i) => 6 + Math.round(10 * Math.abs(Math.sin(i * 1.7) + Math.sin(i * 0.6)))
);

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-16 sm:px-6 sm:py-24">
      <section className="max-w-3xl">
        <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
          A typing test that feels good to type in.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-pretty text-muted-foreground">
          Real books, quotes and code to type, recorded keyboard sounds, and a
          clear picture of how you are improving. There is no account: it all
          stays in your browser.
        </p>
        <Link
          href="/"
          className={cn(buttonVariants({ size: "lg" }), "group mt-8 gap-2 px-5")}>
          Start typing
          <ArrowRight className="transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" />
        </Link>
      </section>

      <Sample />

      <section aria-label="What TypeSonic does" className="mt-24 border-t">
        {PILLARS.map((pillar) => (
          <div
            key={pillar.title}
            className="grid gap-4 border-b py-10 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-12">
            <h2 className="text-xl font-semibold tracking-tight">
              {pillar.title}
            </h2>
            <div className="space-y-5">
              <p className="max-w-prose leading-relaxed text-muted-foreground">
                {pillar.text}
              </p>
              <ul className="flex flex-wrap gap-2">
                {pillar.facts.map((fact) => (
                  <li
                    key={fact}
                    className="rounded-full bg-secondary/70 px-3 py-1 text-sm">
                    {fact}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </section>

      <section className="grid gap-4 border-b py-10 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-12">
        <h2 className="text-xl font-semibold tracking-tight">
          Made for the keyboard
        </h2>
        <dl className="grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-3 text-sm">
          <dt>Any key</dt>
          <dd className="text-muted-foreground">Starts the test</dd>
          <dt className="flex items-center gap-1">
            <Key>Tab</Key> <Key>Enter</Key>
          </dt>
          <dd className="text-muted-foreground">A new test</dd>
          <dt>
            <Key>Esc</Key>
          </dt>
          <dd className="text-muted-foreground">Ends the test</dd>
        </dl>
      </section>

      <p className="mt-10 text-sm text-muted-foreground">
        Texts come from Project Gutenberg, Wikipedia, Wikiquote and open source projects.{" "}
        <a
          href="/content/LICENSES.md"
          className="rounded-sm text-foreground underline underline-offset-4 hover:text-sonic">
          See every source and licence
        </a>
        .
      </p>
    </main>
  );
}

/** The typing screen in miniature, drawn with the current theme. */
function Sample() {
  return (
    <figure
      aria-hidden
      className="mt-16 overflow-hidden rounded-2xl border bg-card px-6 py-8 sm:px-10 sm:py-12">
      <p className="font-type text-xl leading-[1.9] sm:text-2xl">
        <span className="text-foreground">The sea was calm, and the </span>
        <span className="text-mistake underline decoration-mistake/50 underline-offset-4">
          w
        </span>
        <span className="text-foreground">ind </span>
        <span className="relative text-untyped">
          <span className="absolute -inset-y-[0.1em] -left-px w-0.5 animate-pulse rounded-full bg-sonic motion-reduce:animate-none" />
          c
        </span>
        <span className="text-untyped">
          ame softly from the west, over the low hills.
        </span>
      </p>
      <div className="mt-8 flex h-8 items-end gap-[3px]">
        {BARS.map((height, i) => (
          <span
            key={i}
            className={cn(
              "w-[3px] rounded-full",
              i === 23 ? "bg-mistake" : "bg-sonic"
            )}
            style={{ height }}
          />
        ))}
      </div>
    </figure>
  );
}
