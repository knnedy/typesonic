import {
  useState,
  type ChangeEvent,
  type RefObject,
  type SyntheticEvent,
} from "react";
import { Clock } from "lucide-react";
import { ContentPicker } from "@/features/content/content-picker";
import { TextDialog } from "@/features/content/text-dialog";
import { useCustomText } from "@/features/content/texts-store";
import { useGhost } from "@/features/typing-test/use-ghost";
import { hiddenWhen } from "@/features/typing-test/focus-mode";
import { PromptText } from "@/features/typing-test/prompt-text";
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
  const { session, loadFailed, secondsLeft, liveWpm, pace } = useSession();
  const ghost = useGhost(session, pace);
  const { mode, duration, focusMode, instantFeedback, showLiveWpm } =
    useSettings();
  const customText = useCustomText();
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
        <ContentPicker
          disabled={running}
          onRestart={startTest}
          typingInput={inputRef}
        />
      </div>

      {!finished && (
        <div className="space-y-2">
          <div
            aria-hidden
            className="flex items-baseline justify-between font-mono tabular-nums">
            <span className="text-2xl font-semibold">{secondsLeft}</span>
            {ghost !== null && session && (
              <Lead characters={session.input.length - ghost} />
            )}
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
              ghost={ghost}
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
        {mode === "custom" && !customText && <NoText typingInput={inputRef} />}
        {loadFailed && <LoadFailed />}
      </div>
    </CardContent>
  );
}

function Lead({ characters }: { characters: number }) {
  return (
    <span className="flex items-center gap-2 text-sm text-muted-foreground">
      <span className="h-4 w-0.5 rounded-full bg-chart-1" />
      {characters === 0
        ? "Level with your best"
        : `${Math.abs(characters)} ${characters > 0 ? "ahead of" : "behind"} your best`}
    </span>
  );
}

function NoText({
  typingInput,
}: {
  typingInput: RefObject<HTMLElement | null>;
}) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-md bg-background p-4 text-center font-sans text-base">
      <p>Practise with a text of your own: an article, a speech, your notes.</p>
      <TextDialog
        typingInput={typingInput}
        trigger={<Button>Add a text</Button>}
      />
    </div>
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
