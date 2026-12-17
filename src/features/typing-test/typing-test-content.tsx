import {
  useState,
  type ChangeEvent,
  type RefObject,
  type SyntheticEvent,
} from "react";
import { Award, Clock } from "lucide-react";
import { ContentPicker } from "@/features/content/content-picker";
import type { Source } from "@/features/content/deck";
import { hiddenWhen } from "@/features/typing-test/focus-mode";
import { PromptText } from "@/features/typing-test/prompt-text";
import TestStats from "@/features/typing-test/test-stats";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DURATIONS,
  updateSettings,
  useSettings,
} from "@/features/settings/settings-store";
import { enterText } from "@/features/typing-test/enter-text";
import { startTest, useSession } from "@/features/typing-test/session-store";
import { soundKeyDown, soundKeyUp, useSoundPack } from "@/features/sounds/key-sounds";
import { cn } from "@/lib/utils";

/** A caret in the middle would let edits rewrite text already typed. */
function keepCaretAtEnd(event: SyntheticEvent<HTMLTextAreaElement>) {
  const { value, selectionStart } = event.currentTarget;
  if (selectionStart !== value.length) {
    event.currentTarget.setSelectionRange(value.length, value.length);
  }
}

export default function TypingTestContent({
  inputRef,
}: {
  inputRef: RefObject<HTMLTextAreaElement | null>;
}) {
  const { session, loadFailed, secondsLeft, liveWpm, result } = useSession();
  const { mode, duration, focusMode, instantFeedback, showLiveWpm } =
    useSettings();
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  useSoundPack();

  const running = session?.status === "running";
  const finished = session?.status === "finished";
  const paused = session !== null && !finished && !focused;
  const optionsClass = hiddenWhen(focusMode && running);

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const { value } = event.target;
    const composing = (event.nativeEvent as InputEvent).isComposing;
    // Wait for half-finished accents and IME text. Plain letters count at
    // once, because Android keyboards compose every word.
    if (composing && /[^\x00-\x7f]/.test(value)) {
      setDraft(value);
      return;
    }
    setDraft(null);
    enterText(value);
  };

  return (
    <CardContent className="space-y-4">
      <div className={optionsClass}>
        <Tabs
          value={duration}
          onValueChange={(value) => updateSettings({ duration: value })}
          className="w-full">
          <TabsList className="w-full" aria-label="Test length">
            {DURATIONS.map((seconds) => (
              <TabsTrigger key={seconds} value={seconds} disabled={running}>
                <Clock />
                {seconds}s
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      <div className={optionsClass}>
        <ContentPicker disabled={running} />
      </div>

      {!finished && (
        <div className="space-y-2">
          <div
            aria-hidden
            className="flex items-baseline justify-between font-mono tabular-nums">
            <span className="text-2xl font-semibold">{secondsLeft}</span>
            {showLiveWpm && (
              <span className="text-muted-foreground">
                <span className="text-2xl font-semibold text-foreground">
                  {liveWpm === null ? "–" : Math.round(liveWpm)}
                </span>{" "}
                wpm
              </span>
            )}
          </div>
          <div
            role="timer"
            aria-label={`${secondsLeft} seconds left`}
            className="h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
            <div
              className={cn(
                "h-full bg-primary",
                running && "transition-all duration-1000 ease-linear"
              )}
              style={{
                width: `${(secondsLeft / duration) * 100}%`,
              }}
            />
          </div>
        </div>
      )}

      <div
        className={cn(
          "relative rounded-md bg-gray-50 p-4 font-mono text-lg leading-relaxed dark:bg-gray-900",
          // A fixed height, because the text grows while you type.
          mode === "code" ? "h-80" : "h-52"
        )}>
        {session && (
          <div
            className={cn(
              "h-full transition-opacity duration-150",
              paused && "opacity-40 delay-150"
            )}>
            <PromptText
              text={session.text}
              input={session.input}
              showMistakes={instantFeedback}
              caret={
                finished || !focused ? "hidden" : running ? "typing" : "waiting"
              }
            />
          </div>
        )}
        <p
          aria-hidden
          className={cn(
            "absolute inset-0 flex items-center justify-center p-4 text-center font-sans text-base font-medium transition-opacity duration-150",
            paused ? "opacity-100 delay-150" : "opacity-0"
          )}>
          <span className="rounded-md border bg-background px-4 py-2 text-foreground shadow-sm">
            <span className="pointer-coarse:hidden">
              Click here or press any key to type
            </span>
            <span className="hidden pointer-coarse:inline">
              Tap here to type
            </span>
          </span>
        </p>
        {/* Covers the text, so a click or tap anywhere on it starts typing. */}
        <textarea
          ref={inputRef}
          value={draft ?? session?.input ?? ""}
          readOnly={!session || finished}
          onChange={handleChange}
          onCompositionEnd={(event) => {
            setDraft(null);
            enterText(event.currentTarget.value);
          }}
          onKeyDown={finished ? undefined : soundKeyDown}
          onKeyUp={soundKeyUp}
          onSelect={keepCaretAtEnd}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onPaste={(event) => event.preventDefault()}
          onDrop={(event) => event.preventDefault()}
          className={cn(
            "absolute inset-0 size-full cursor-text resize-none overflow-hidden opacity-0",
            finished && "pointer-events-none"
          )}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          aria-label="Typing input"
        />
        {loadFailed && <LoadFailed />}
      </div>

      {result && (
        <div className="mt-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Results</h2>
            {result.isNewBest && (
              <div className="flex items-center rounded-full bg-amber-100 px-3 py-1 text-sm font-medium text-amber-600 dark:bg-amber-950 dark:text-amber-400">
                <Award className="mr-1 size-4" />
                New Record!
              </div>
            )}
          </div>
          <TestStats result={result} />
          <Sources sources={result.sources} />
        </div>
      )}
    </CardContent>
  );
}

function LoadFailed() {
  return (
    <div
      role="alert"
      className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-md bg-background p-4 text-center font-sans text-base">
      <p>The texts could not be downloaded. Check your connection.</p>
      <div className="flex gap-2">
        <Button onClick={startTest}>Try again</Button>
        <Button
          variant="outline"
          onClick={() => updateSettings({ mode: "words" })}>
          Type common words
        </Button>
      </div>
    </div>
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
