"use client";

import type { ReactNode } from "react";
import { useTheme } from "next-themes";
import { Play, Settings } from "lucide-react";
import { ViewSwitch } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { KEYBOARD_LAYOUTS } from "@/features/layouts/layouts";
import {
  updateSettings,
  useSettings,
  type Settings as SettingsState,
} from "@/features/settings/settings-store";
import {
  SOUND_PACK_IDS,
  SOUND_PACKS,
  type SoundPack,
} from "@/features/sounds/packs";
import { previewPack } from "@/features/sounds/player";
import {
  THEME_IDS,
  THEMES,
  type CaretShape,
  type ThemeId,
} from "@/features/themes/themes";
import { cn } from "@/lib/utils";

const PACK_LABELS = Object.fromEntries(
  SOUND_PACK_IDS.map((id) => [id, SOUND_PACKS[id].name])
) as Record<SoundPack, string>;

const playSample = (pack: SoundPack) => void previewPack(pack).catch(() => {});

export default function SettingsPanel() {
  return (
    <Sheet>
      <SheetTrigger
        render={<Button variant="ghost" size="icon" title="Settings" />}>
        <Settings />
        <span className="sr-only">Settings</span>
      </SheetTrigger>
      <SheetContent
        className="gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-md"
        // Back to typing, when there is a test to type.
        finalFocus={() =>
          document.querySelector<HTMLElement>("[aria-label='Typing input']") ??
          true
        }>
        <SheetHeader className="px-6 pt-5 pb-4">
          <SheetTitle className="text-base">Settings</SheetTitle>
          <SheetDescription className="sr-only">
            Theme, typing, sound and keyboard
          </SheetDescription>
        </SheetHeader>
        <div className="flex-1 space-y-8 overflow-y-auto px-6 pb-8">
          <Appearance />
          <Typing />
          <Sound />
          <Keyboard />
        </div>
      </SheetContent>
    </Sheet>
  );
}

function Appearance() {
  const theme = useSettings((s) => s.theme);
  const { theme: mode = "system", setTheme } = useTheme();
  return (
    <Section
      title="Theme"
      action={
        <ViewSwitch
          value={mode as "light" | "dark" | "system"}
          options={{ light: "Light", dark: "Dark", system: "Auto" }}
          onChange={setTheme}
        />
      }>
      <div className="grid grid-cols-2 gap-2.5 pt-1">
        {THEME_IDS.map((id) => (
          <ThemeCard key={id} id={id} on={theme === id} />
        ))}
      </div>
    </Section>
  );
}

const BARS = [5, 9, 7, 12, 8, 14, 10, 6, 11, 8];

/** A small live sample of the theme, drawn with its own tokens and fonts. */
function ThemeCard({ id, on }: { id: ThemeId; on: boolean }) {
  const { name, description, caret } = THEMES[id];
  return (
    <button
      type="button"
      data-theme={id}
      aria-pressed={on}
      aria-label={`${name}: ${description}`}
      onClick={() => updateSettings({ theme: id })}
      className={cn(
        "flex flex-col gap-3 overflow-hidden rounded-xl border bg-background p-3 text-left font-sans transition-[box-shadow,translate] duration-150 outline-none hover:-translate-y-px focus-visible:ring-2 focus-visible:ring-sonic motion-reduce:hover:translate-y-0",
        on && "ring-2 ring-sonic"
      )}>
      <span
        aria-hidden
        className="font-type text-base leading-none whitespace-nowrap">
        <span className="text-foreground">the q</span>
        <span className="relative text-untyped">
          <span className={cn("absolute bg-sonic", CARETS[caret])} />u
        </span>
        <span className="text-untyped">ick fox</span>
      </span>
      <span aria-hidden className="flex h-3 items-end gap-0.5">
        {BARS.map((height, i) => (
          <span
            key={i}
            className={cn(
              "w-[3px] rounded-full",
              i === 6 ? "bg-mistake" : "bg-sonic/80"
            )}
            style={{ height: height * 0.85 }}
          />
        ))}
      </span>
      <span aria-hidden className="space-y-0.5">
        <span className="block text-sm leading-tight font-semibold text-foreground">
          {name}
        </span>
        <span className="block truncate text-xs text-muted-foreground">
          {description}
        </span>
      </span>
    </button>
  );
}

/** The theme's own caret, drawn on the next letter as in a real test. */
const CARETS: Record<CaretShape, string> = {
  line: "-left-px -inset-y-[0.12em] w-0.5 rounded-full",
  block: "inset-x-0 -inset-y-[0.12em] rounded-[2px] opacity-35",
  underline: "inset-x-0 -bottom-[0.22em] h-0.5 rounded-full",
};

function Typing() {
  const { focusMode, instantFeedback, showLiveWpm } = useSettings();
  return (
    <Section title="Typing">
      <ToggleRow
        setting="focusMode"
        on={focusMode}
        label="Hide everything but the text"
        description="While a test runs. Move the mouse to bring it back."
      />
      <ToggleRow
        setting="instantFeedback"
        on={instantFeedback}
        label="Show mistakes as you type"
        description="Wrong letters turn red straight away."
      />
      <ToggleRow
        setting="showLiveWpm"
        on={showLiveWpm}
        label="Live WPM"
        description="Your speed above the text while you type."
      />
    </Section>
  );
}

function Sound() {
  const { soundEnabled, soundPack, volume, mistakeSound } = useSettings();
  return (
    <Section title="Sound">
      <ToggleRow
        setting="soundEnabled"
        on={soundEnabled}
        label="Key sounds"
        description="Recorded keyboards, played as you type."
      />
      {soundEnabled && (
        <>
          <Row label="Keyboard" htmlFor="key-sound">
            <div className="flex items-center gap-1.5">
              <Select
                value={soundPack}
                items={PACK_LABELS}
                onValueChange={(id) => {
                  if (!id) return;
                  updateSettings({ soundPack: id });
                  playSample(id);
                }}>
                <SelectTrigger
                  id="key-sound"
                  size="sm"
                  className="w-36"
                  aria-label="Key sound">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent align="end" alignItemWithTrigger={false}>
                  {SOUND_PACK_IDS.map((id) => (
                    <SelectItem key={id} value={id}>
                      <span className="flex flex-col">
                        {SOUND_PACKS[id].name}
                        <span className="text-xs text-muted-foreground">
                          {SOUND_PACKS[id].description}
                        </span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Play a sample"
                onClick={() => playSample(soundPack)}>
                <Play />
              </Button>
            </div>
          </Row>
          <Row label="Volume" labelId="volume-label">
            <Slider
              className="w-36"
              aria-labelledby="volume-label"
              value={[volume]}
              step={5}
              onValueChange={(value) =>
                updateSettings({ volume: [value].flat()[0] })
              }
              onValueCommitted={() => playSample(soundPack)}
            />
          </Row>
          <ToggleRow
            setting="mistakeSound"
            on={mistakeSound}
            label="Knock on mistakes"
            description="A duller sound for a wrong key."
          />
        </>
      )}
    </Section>
  );
}

function Keyboard() {
  const keyboardLayout = useSettings((s) => s.keyboardLayout);
  return (
    <Section title="Keyboard">
      <Row
        label="Layout"
        htmlFor="keyboard-layout"
        description="Practise another layout without changing your system. Expects a US-style keyboard.">
        <Select
          value={keyboardLayout}
          items={KEYBOARD_LAYOUTS}
          onValueChange={(value) =>
            value && updateSettings({ keyboardLayout: value })
          }>
          <SelectTrigger
            id="keyboard-layout"
            size="sm"
            className="w-36"
            aria-label="Keyboard layout">
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end" alignItemWithTrigger={false}>
            {Object.entries(KEYBOARD_LAYOUTS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Row>
    </Section>
  );
}

function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="space-y-2">
      <div className="flex min-h-7 items-center justify-between">
        <h3 className="text-xs font-medium text-muted-foreground">{title}</h3>
        {action}
      </div>
      <div className="divide-y divide-border/70">{children}</div>
    </section>
  );
}

function Row({
  label,
  description,
  htmlFor,
  labelId,
  children,
}: {
  label: string;
  description?: string;
  htmlFor?: string;
  labelId?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3">
      <div className="min-w-48 flex-1 space-y-0.5">
        <Label id={labelId} htmlFor={htmlFor} className="text-sm font-medium">
          {label}
        </Label>
        {description && (
          <p className="text-[13px] leading-snug text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {children}
    </div>
  );
}

type Toggle = {
  [K in keyof SettingsState]: SettingsState[K] extends boolean ? K : never;
}[keyof SettingsState];

function ToggleRow({
  setting,
  on,
  label,
  description,
}: {
  setting: Toggle;
  on: boolean;
  label: string;
  description: string;
}) {
  return (
    <Row label={label} description={description} htmlFor={setting}>
      <Switch
        id={setting}
        checked={on}
        onCheckedChange={(checked) => updateSettings({ [setting]: checked })}
      />
    </Row>
  );
}
