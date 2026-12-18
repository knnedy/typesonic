import {
  useState,
  type ChangeEvent,
  type RefObject,
  type SyntheticEvent,
} from "react";
import { Button } from "@/components/ui/button";
import { BarDivider, BarTabs, OptionBar } from "@/components/option-bar";
import { hasTextLanguage } from "@/features/content/choices";
import { ContentPicker } from "@/features/content/content-picker";
import { TextDialog } from "@/features/content/text-dialog";
import { useCustomText } from "@/features/content/texts-store";
import {
  DURATIONS,
  updateSettings,
  useSettings,
} from "@/features/settings/settings-store";
import {
  soundKeyDown,
  soundKeyUp,
  useSoundPack,
} from "@/features/sounds/key-sounds";
import { enterText } from "@/features/typing-test/enter-text";
import { stepsBackWhileTyping } from "@/features/typing-test/focus-mode";
import { PromptText } from "@/features/typing-test/prompt-text";
import { startTest, useSession } from "@/features/typing-test/session-store";
import { useGhost } from "@/features/typing-test/use-ghost";
import { WaveformStrip } from "@/features/typing-test/waveform-strip";
import { cn } from "@/lib/utils";

/** A caret in the middle would let edits rewrite text already typed. */
function keepCaretAtEnd(event: SyntheticEvent<HTMLTextAreaElement>) {
  const { value, selectionStart } = event.currentTarget;
  if (selectionStart !== value.length) {
    event.currentTarget.setSelectionRange(value.length, value.length);
  }
}

/** What to type and for how long. */
export function TestOptions({
  inputRef,
}: {
  inputRef: RefObject<HTMLTextAreaElement | null>;
}) {
  const duration = useSettings((s) => s.duration);
  const running = useSession((s) => s.session?.status === "running");

  return (
    <OptionBar className={stepsBackWhileTyping}>
      <ContentPicker
        disabled={running}
        onRestart={startTest}
        typingInput={inputRef}
      />
      <BarDivider />
      <BarTabs
        label="Test length"
        value={duration}
        disabled={running}
        onChange={(value) => updateSettings({ duration: value })}
        options={DURATIONS.map((seconds) => ({
          value: seconds,
          content: seconds,
          label: `${seconds} seconds`,
        }))}
      />
    </OptionBar>
  );
}

export default function TypingArea({
  inputRef,
  className,
}: {
  inputRef: RefObject<HTMLTextAreaElement | null>;
  className?: string;
}) {
  const { session, loadFailed, secondsLeft, liveWpm, pace } = useSession();
  const ghost = useGhost(session, pace);
  const { mode, duration, instantFeedback, showLiveWpm, textLanguage } =
    useSettings();
  const textLang =
    hasTextLanguage(mode) && textLanguage !== "en" ? textLanguage : undefined;
  const customText = useCustomText();
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  useSoundPack();

  const running = session?.status === "running";
  const finished = session?.status === "finished";
  const paused = session !== null && !finished && !focused;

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
    // Stays in the page after a test, so focus and Tab then Enter keep working.
    <div className={cn(finished && "sr-only", className)}>
      <div
        aria-hidden
        className="mb-5 flex items-baseline justify-between font-type tabular-nums">
        <span className="text-2xl font-medium text-sonic">{secondsLeft}</span>
        {ghost !== null && session && (
          <Lead characters={session.input.length - ghost} />
        )}
        <span
          className={cn(
            "text-sm text-muted-foreground transition-opacity",
            !showLiveWpm && "invisible"
          )}>
          <span className="text-2xl font-medium text-foreground">
            {liveWpm === null ? "–" : Math.round(liveWpm)}
          </span>{" "}
          wpm
        </span>
      </div>
      <div
        role="timer"
        aria-label={`${secondsLeft} seconds left`}
        className="sr-only">
        {secondsLeft}
      </div>

      <div
        className={cn(
          "relative font-type text-[clamp(1.2rem,2.3vw,1.75rem)] leading-[1.9] tracking-[-0.01em]",
          // A fixed height, because the text grows while you type.
          mode === "code" ? "h-[calc(7*1.9em)]" : "h-[calc(3*1.9em)]"
        )}>
        {session && (
          <div
            className={cn(
              // Blurs after a pause, but clears quickly on the key that wakes it.
              "h-full transition-[opacity,filter] duration-150",
              paused && "opacity-35 blur-[3px] delay-150 duration-300"
            )}>
            <PromptText
              text={session.text}
              input={session.input}
              showMistakes={instantFeedback}
              ghost={ghost}
              lang={textLang}
              caret={
                finished || !focused ? "hidden" : running ? "typing" : "waiting"
              }
            />
          </div>
        )}
        <p
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 flex items-center justify-center font-sans text-base font-medium transition-opacity duration-150",
            paused ? "opacity-100 delay-150 duration-300" : "opacity-0"
          )}>
          <span className="pointer-coarse:hidden">
            Click or press any key to type
          </span>
          <span className="hidden pointer-coarse:inline">Tap to type</span>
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
        {mode === "custom" && !customText && (
          <NoText typingInput={inputRef} />
        )}
        {loadFailed && <LoadFailed />}
      </div>

      <div className="mt-6">
        <WaveformStrip session={session} />
        <div
          aria-hidden
          className="mt-2 h-0.5 overflow-hidden rounded-full bg-border/60">
          <div
            className={cn(
              "h-full origin-left rounded-full bg-foreground/25",
              running && "transition-transform duration-1000 ease-linear"
            )}
            style={{ transform: `scaleX(${1 - secondsLeft / duration})` }}
          />
        </div>
      </div>
    </div>
  );
}

function Lead({ characters }: { characters: number }) {
  return (
    <span className="flex items-center gap-2 font-sans text-sm text-muted-foreground">
      <span className="h-4 w-0.5 rounded-full bg-ghost" />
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
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-background text-center font-sans text-base">
      <p className="text-muted-foreground">
        Practise with a text of your own: an article, a speech, your notes.
      </p>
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
      className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-background text-center font-sans text-base">
      <p>
        {navigator.onLine
          ? "The texts could not be downloaded. Check your connection."
          : "You're offline. These texts download the first time you use them."}
      </p>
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
