import { useEffect, useRef } from "react";
import { Award, Clock } from "lucide-react";
import { PromptText } from "@/features/typing-test/prompt-text";
import TestStats from "@/features/typing-test/test-stats";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Difficulty } from "@/engine";
import {
  DURATIONS,
  updateSettings,
  useSettings,
} from "@/features/settings/settings-store";
import {
  startTest,
  typeInput,
  useSession,
} from "@/features/typing-test/session-store";
import { useAudio } from "@/features/typing-test/use-audio";

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
  code: "Code",
};

export default function TypingTestContent({
  fullscreen,
}: {
  fullscreen: boolean;
}) {
  const { session, secondsLeft, result } = useSession();
  const { difficulty, duration, focusMode, instantFeedback, soundEnabled } =
    useSettings();
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const { playCorrectSound, playErrorSound } = useAudio();

  const active = session !== null && session.status !== "finished";
  const optionsClass = focusMode && active ? "sr-only" : undefined;

  useEffect(() => {
    if (active) inputRef.current?.focus();
  }, [active, fullscreen]);

  const handleInput = (value: string) => {
    const before = session?.keystrokes.length ?? 0;
    typeInput(value);
    const keystrokes = useSession.getState().session?.keystrokes ?? [];
    const last = keystrokes.at(-1);
    if (!soundEnabled || keystrokes.length === before) return;
    if (last?.kind === "insert" && !last.correct) playErrorSound();
    else playCorrectSound();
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
              <TabsTrigger key={seconds} value={seconds} disabled={active}>
                <Clock />
                {seconds}s
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      <div className={optionsClass}>
        <Select
          value={difficulty}
          items={DIFFICULTY_LABELS}
          onValueChange={(value) =>
            value && updateSettings({ difficulty: value })
          }
          disabled={active}>
          <SelectTrigger aria-label="Difficulty">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(DIFFICULTY_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {active && (
        <div
          role="timer"
          aria-label={`${secondsLeft} seconds left`}
          className="h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
          <div
            className="h-full bg-primary transition-all duration-1000 ease-linear"
            style={{ width: `${(secondsLeft / duration) * 100}%` }}
          />
        </div>
      )}

      <div
        className="relative min-h-[150px] rounded-md bg-gray-50 p-4 font-mono text-lg leading-relaxed dark:bg-gray-900"
        onClick={() => inputRef.current?.focus()}>
        {session ? (
          <PromptText
            text={session.text}
            input={session.input}
            showMistakes={instantFeedback}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center rounded-md bg-black/5 dark:bg-white/5">
            <Button onClick={startTest} className="px-8 py-6 text-lg">
              Start Typing Test
            </Button>
          </div>
        )}
      </div>

      <textarea
        ref={inputRef}
        value={session?.input ?? ""}
        onChange={(event) => handleInput(event.target.value)}
        onPaste={(event) => event.preventDefault()}
        onDrop={(event) => event.preventDefault()}
        className="sr-only"
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        aria-label="Typing input"
        disabled={!active}
      />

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
        </div>
      )}
    </CardContent>
  );
}
