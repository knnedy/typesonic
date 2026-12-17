import type React from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  CircleAlert,
  Gauge,
  Play,
  Settings,
  Trash2,
  Palette,
  Keyboard,
  Eye,
  Volume2,
  Zap,
} from "lucide-react";
import { clearEntries, resetBests } from "@/features/history/history-store";
import {
  updateSettings,
  useSettings,
} from "@/features/settings/settings-store";
import { KEYBOARD_LAYOUTS } from "@/features/layouts/layouts";
import {
  SOUND_PACK_IDS,
  SOUND_PACKS,
  type SoundPack,
} from "@/features/sounds/packs";
import { previewPack } from "@/features/sounds/player";
import { THEMES, type CardTheme } from "@/features/themes/themes";
import { motion } from "motion/react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const PACK_LABELS = Object.fromEntries(
  SOUND_PACK_IDS.map((id) => [id, SOUND_PACKS[id].name])
) as Record<SoundPack, string>;

export default function SettingsPanel() {
  const {
    theme,
    focusMode,
    keyboardLayout,
    instantFeedback,
    showLiveWpm,
  } = useSettings();

  return (
    <Sheet>
      <SheetTrigger
        render={
          <Button
            variant="outline"
            size="icon"
            className="relative overflow-hidden group text-foreground"
          />
        }>
        <Tooltip>
          <TooltipTrigger render={<span className="flex" />}>
            <Settings className="h-4 w-4 transition-transform group-hover:scale-110" />
          </TooltipTrigger>
          <TooltipContent>Settings</TooltipContent>
        </Tooltip>
        <span className="sr-only">Open settings</span>
      </SheetTrigger>
      <SheetContent className="w-full md:w-[600px] p-0 overflow-hidden">
        <div className="h-full flex flex-col">
          <SheetHeader className="p-6 border-b">
            <SheetTitle className="text-xl">Settings</SheetTitle>
            <SheetDescription className="text-sm mt-1">
              Customize your typing test experience
            </SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-auto">
            <div className="p-6 space-y-6">
              <SettingsSection
                title="Appearance"
                icon={<Palette className="h-4 w-4" />}>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.keys(THEMES) as CardTheme[]).map((themeOption) => (
                    <Button
                      key={themeOption}
                      variant={theme === themeOption ? "default" : "outline"}
                      className={`justify-start ${THEMES[themeOption]}`}
                      onClick={() => updateSettings({ theme: themeOption })}>
                      {themeOption.charAt(0).toUpperCase() +
                        themeOption.slice(1)}
                    </Button>
                  ))}
                </div>
              </SettingsSection>

              <SettingsSection
                title="Test Options"
                icon={<Zap className="h-4 w-4" />}>
                <SettingsToggle
                  id="focus"
                  label="Focus Mode"
                  checked={focusMode}
                  onCheckedChange={(on) => updateSettings({ focusMode: on })}
                  icon={<Eye className="h-4 w-4" />}
                />
                <SettingsToggle
                  id="feedback"
                  label="Instant Feedback"
                  checked={instantFeedback}
                  onCheckedChange={(on) =>
                    updateSettings({ instantFeedback: on })
                  }
                  icon={<Zap className="h-4 w-4" />}
                />
                <SettingsToggle
                  id="live-wpm"
                  label="Live WPM"
                  checked={showLiveWpm}
                  onCheckedChange={(on) => updateSettings({ showLiveWpm: on })}
                  icon={<Gauge className="h-4 w-4" />}
                />
              </SettingsSection>

              <SoundSettings />

              <SettingsSection
                title="Keyboard Layout"
                icon={<Keyboard className="h-4 w-4" />}>
                <Select
                  value={keyboardLayout}
                  items={KEYBOARD_LAYOUTS}
                  onValueChange={(value) =>
                    value && updateSettings({ keyboardLayout: value })
                  }>
                  <SelectTrigger
                    className="w-full"
                    aria-label="Keyboard layout">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(KEYBOARD_LAYOUTS).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="mt-2 text-sm text-muted-foreground">
                  Practise another layout without changing your system. Expects
                  a US-style keyboard.
                </p>
              </SettingsSection>

              <SettingsSection
                title="Reset Data"
                icon={<Trash2 className="h-4 w-4" />}>
                <div className="space-y-2">
                  <Button
                    variant="destructive"
                    onClick={resetBests}
                    className="w-full justify-start">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Reset Personal Best
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={clearEntries}
                    className="w-full justify-start">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Clear History
                  </Button>
                </div>
              </SettingsSection>
            </div>
          </div>

          <div className="p-6 border-t">
            <SheetClose render={<Button className="w-full" />}>
              Close Settings
            </SheetClose>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function SoundSettings() {
  const { soundEnabled, soundPack, volume, mistakeSound } = useSettings();

  return (
    <SettingsSection title="Sound" icon={<Volume2 className="h-4 w-4" />}>
      <SettingsToggle
        id="sound"
        label="Key Sounds"
        checked={soundEnabled}
        onCheckedChange={(on) => updateSettings({ soundEnabled: on })}
        icon={<Keyboard className="h-4 w-4" />}
      />
      {soundEnabled && (
        <>
          <div className="flex items-center gap-2 py-2">
            <Select
              value={soundPack}
              items={PACK_LABELS}
              onValueChange={(id) => {
                if (!id) return;
                updateSettings({ soundPack: id });
                void previewPack(id).catch(() => {});
              }}>
              <SelectTrigger className="w-full" aria-label="Key sound">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SOUND_PACK_IDS.map((id) => (
                  <SelectItem key={id} value={id}>
                    {SOUND_PACKS[id].name}
                    <span className="text-muted-foreground">
                      {SOUND_PACKS[id].description}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="icon"
              aria-label="Play a sample"
              onClick={() => void previewPack(soundPack).catch(() => {})}>
              <Play />
            </Button>
          </div>
          <div className="flex items-center gap-4 py-2">
            <span id="volume-label" className="text-sm font-medium">
              Volume
            </span>
            <Slider
              aria-labelledby="volume-label"
              value={[volume]}
              step={5}
              onValueChange={(value) =>
                updateSettings({ volume: [value].flat()[0] })
              }
              onValueCommitted={() =>
                void previewPack(soundPack).catch(() => {})
              }
            />
          </div>
          <SettingsToggle
            id="mistake-sound"
            label="Knock on Mistakes"
            checked={mistakeSound}
            onCheckedChange={(on) => updateSettings({ mistakeSound: on })}
            icon={<CircleAlert className="h-4 w-4" />}
          />
        </>
      )}
    </SettingsSection>
  );
}

function SettingsSection({
  title,
  children,
  icon,
}: {
  title: string;
  children: React.ReactNode;
  icon: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}>
      <div className="flex items-center gap-2 mb-4">
        {icon}
        <h3 className="text-sm font-medium">{title}</h3>
      </div>
      {children}
      <Separator className="mt-4" />
    </motion.div>
  );
}

function SettingsToggle({
  id,
  label,
  checked,
  onCheckedChange,
  icon,
}: {
  id: string;
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  icon: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between py-2">
      <div className="flex items-center gap-2">
        {icon}
        <Label htmlFor={id} className="text-sm">
          {label}
        </Label>
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}
