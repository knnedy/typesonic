import type { ReactNode, RefObject } from "react";
import {
  AtSign,
  BookOpen,
  Code,
  FileText,
  Ghost,
  Hash,
  Pencil,
  Plus,
  Quote,
  Target,
  Undo2,
  WholeWord,
} from "lucide-react";
import {
  BarButton,
  BarDivider,
  BarGroup,
  BarSelect,
  BarTabs,
  BarText,
} from "@/components/option-bar";
import { kindKey, useHistory } from "@/features/history/history-store";
import { useKeyStats } from "@/features/history/key-stats-store";
import { updateSettings, useSettings } from "@/features/settings/settings-store";
import {
  contentKey,
  DIFFICULTIES,
  hasTextLanguage,
  LANGUAGES,
  MODES,
  TEXT_LANGUAGES,
  type Difficulty,
  type Mode,
} from "./choices";
import { TextDialog } from "./text-dialog";
import { setPosition, useCustomText, useTexts } from "./texts-store";
import { findWeakKeys } from "./weak-keys";

const MODE_ICONS: Record<Mode, ReactNode> = {
  words: <WholeWord />,
  prose: <BookOpen />,
  quotes: <Quote />,
  code: <Code />,
  practice: <Target />,
  custom: <FileText />,
};

/** The options of the chosen kind of text, then the kinds themselves. */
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
  const { mode, difficulty, language, textLanguage, punctuation, numbers, ghost } =
    settings;
  const hasPace = useHistory(
    (s) => kindKey({ ...settings, content: contentKey(settings) }) in s.paces
  );

  const options = (
    <>
      {hasTextLanguage(mode) && (
        <BarSelect
          label="Text language"
          value={textLanguage}
          options={TEXT_LANGUAGES}
          disabled={disabled}
          onChange={(value) => updateSettings({ textLanguage: value })}
        />
      )}
      {mode === "words" && (
        <>
          <BarButton
            on={punctuation}
            disabled={disabled}
            onClick={() => updateSettings({ punctuation: !punctuation })}>
            <AtSign />
            Punctuation
          </BarButton>
          <BarButton
            on={numbers}
            disabled={disabled}
            onClick={() => updateSettings({ numbers: !numbers })}>
            <Hash />
            Numbers
          </BarButton>
        </>
      )}
      {mode === "prose" && (
        <BarTabs
          label="Difficulty"
          value={difficulty}
          disabled={disabled}
          onChange={(value: Difficulty) => updateSettings({ difficulty: value })}
          options={Object.entries(DIFFICULTIES).map(([value, name]) => ({
            value: value as Difficulty,
            content: name,
          }))}
        />
      )}
      {mode === "code" && (
        <BarSelect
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
        <BarButton
          on={ghost}
          disabled={disabled}
          onClick={() => updateSettings({ ghost: !ghost })}>
          <Ghost />
          Race your best
        </BarButton>
      )}
    </>
  );
  return (
    <>
      <BarGroup>{options}</BarGroup>
      <BarDivider />
      <BarTabs
        label="What to type"
        value={mode}
        disabled={disabled}
        onChange={(value: Mode) => updateSettings({ mode: value })}
        options={Object.entries(MODES).map(([value, name]) => ({
          value: value as Mode,
          content: (
            <>
              {MODE_ICONS[value as Mode]}
              {name}
            </>
          ),
        }))}
      />
    </>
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
      <BarSelect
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
          <BarButton disabled={disabled}>
            <Pencil />
            Edit
          </BarButton>
        }
      />
      <TextDialog
        typingInput={typingInput}
        trigger={
          <BarButton disabled={disabled}>
            <Plus />
            Add a text
          </BarButton>
        }
      />
      {current.position > 0 && (
        <BarButton
          disabled={disabled}
          onClick={() => {
            setPosition(current.id, 0);
            onRestart();
            typingInput.current?.focus({ preventScroll: true });
          }}>
          <Undo2 />
          Back to the start
        </BarButton>
      )}
    </>
  );
}

function WeakKeys() {
  const keys = useKeyStats((s) => s.keys);
  const weak = findWeakKeys(keys);
  return (
    <BarText>
      {weak ? (
        <>
          Practising
          <span className="font-mono text-sonic">{weak.join(" ")}</span>
        </>
      ) : (
        "Type a few more tests and this will focus on your weakest keys."
      )}
    </BarText>
  );
}
