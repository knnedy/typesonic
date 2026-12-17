"use client";

import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { updateSettings, useSettings } from "@/features/settings/settings-store";

export function SoundToggle() {
  const on = useSettings((s) => s.soundEnabled);
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-pressed={on}
      aria-label="Key sounds"
      title={on ? "Mute key sounds" : "Turn key sounds on"}
      onClick={() => updateSettings({ soundEnabled: !on })}>
      {on ? <Volume2 /> : <VolumeX />}
    </Button>
  );
}
