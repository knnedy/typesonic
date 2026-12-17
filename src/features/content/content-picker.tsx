import type { RefObject } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { kindKey, useHistory } from "@/features/history/history-store";
import { useKeyStats } from "@/features/history/key-stats-store";
import { updateSettings, useSettings } from "@/features/settings/settings-store";
import {
  contentKey,
  DIFFICULTIES,
  LANGUAGES,
  MODES,
  type Mode,
} from "./choices";
import { TextDialog } from "./text-dialog";
import { setPosition, useCustomText, useTexts } from "./texts-store";
import { findWeakKeys } from "./weak-keys";

export function ContentPicker({
  disabled,
  onRestart,
  typingInput,
}: {
  disabled: boolean;
  onRestart: () => void;
  typingInput: RefObject<HTMLElement | null>;
}) {
  const settings = useSettings();
  const { mode, difficulty, language, punctuation, numbers, ghost } = settings;
  const hasPace = useHistory(
    (s) => kindKey({ ...settings, content: contentKey(settings) }) in s.paces
  );

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Tabs
        value={mode}
        onValueChange={(value: Mode) => updateSettings({ mode: value })}>
        <TabsList
          aria-label="What to type"
          className="h-auto! flex-wrap justify-start">
          {Object.entries(MODES).map(([value, label]) => (
            <TabsTrigger key={value} value={value} disabled={disabled}>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {mode === "words" && (
        <>
          <Toggle
            label="Punctuation"
            on={punctuation}
            disabled={disabled}
            onToggle={(on) => updateSettings({ punctuation: on })}
          />
          <Toggle
            label="Numbers"
            on={numbers}
            disabled={disabled}
            onToggle={(on) => updateSettings({ numbers: on })}
          />
        </>
      )}
      {mode === "prose" && (
        <Choice
          label="Difficulty"
          value={difficulty}
          options={DIFFICULTIES}
          disabled={disabled}
          onChange={(value) => updateSettings({ difficulty: value })}
        />
      )}
      {mode === "code" && (
        <Choice
          label="Language"
          value={language}
          options={LANGUAGES}
          disabled={disabled}
          onChange={(value) => updateSettings({ language: value })}
        />
      )}
      {mode === "practice" && <WeakKeys />}
      {mode === "custom" && (
        <MyTexts
          disabled={disabled}
          onRestart={onRestart}
          typingInput={typingInput}
        />
      )}
      {hasPace && (
        <Toggle
          label="Race your best"
          on={ghost}
          disabled={disabled}
          onToggle={(on) => updateSettings({ ghost: on })}
        />
      )}
    </div>
  );
}

function MyTexts({
  disabled,
  onRestart,
  typingInput,
}: {
  disabled: boolean;
  onRestart: () => void;
  typingInput: RefObject<HTMLElement | null>;
}) {
  const texts = useTexts((s) => s.texts);
  const current = useCustomText();
  if (!current) return null;
  return (
    <>
      <Choice
        label="Text"
        value={current.id}
        options={Object.fromEntries(texts.map(({ id, title }) => [id, title]))}
        disabled={disabled}
        onChange={(textId) => updateSettings({ textId })}
      />
      <TextDialog
        text={current}
        typingInput={typingInput}
        trigger={
          <Button variant="ghost" disabled={disabled}>
            Edit
          </Button>
        }
      />
      <TextDialog
        typingInput={typingInput}
        trigger={
          <Button variant="ghost" disabled={disabled}>
            Add a text
          </Button>
        }
      />
      {current.position > 0 && (
        <Button
          variant="ghost"
          disabled={disabled}
          onClick={() => {
            setPosition(current.id, 0);
            onRestart();
            typingInput.current?.focus({ preventScroll: true });
          }}>
          Back to the start
        </Button>
      )}
    </>
  );
}

function WeakKeys() {
  const keys = useKeyStats((s) => s.keys);
  const weak = findWeakKeys(keys);
  return (
    <p className="text-sm text-muted-foreground">
      {weak ? (
        <>
          Practising{" "}
          <span className="font-mono font-semibold text-foreground">
            {weak.join(" ")}
          </span>
        </>
      ) : (
        "Type a few more tests and this will focus on your weakest keys."
      )}
    </p>
  );
}

function Toggle({
  label,
  on,
  disabled,
  onToggle,
}: {
  label: string;
  on: boolean;
  disabled: boolean;
  onToggle: (on: boolean) => void;
}) {
  return (
    <Button
      variant={on ? "secondary" : "ghost"}
      aria-pressed={on}
      disabled={disabled}
      className={on ? undefined : "text-muted-foreground"}
      onClick={() => onToggle(!on)}>
      {label}
    </Button>
  );
}

function Choice<K extends string>({
  label,
  value,
  options,
  disabled,
  onChange,
}: {
  label: string;
  value: K;
  options: Record<K, string>;
  disabled: boolean;
  onChange: (value: K) => void;
}) {
  return (
    <Select
      value={value}
      items={options}
      disabled={disabled}
      onValueChange={(next) => next && onChange(next)}>
      <SelectTrigger aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {(Object.entries(options) as [K, string][]).map(([key, name]) => (
          <SelectItem key={key} value={key}>
            {name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
