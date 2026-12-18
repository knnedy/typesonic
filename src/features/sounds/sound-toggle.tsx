"use client";

import { HeaderAction } from "@/components/header-action";
import { SoundIcon } from "@/components/header-icons";
import { updateSettings, useSettings } from "@/features/settings/settings-store";

export function SoundToggle() {
  const on = useSettings((s) => s.soundEnabled);
  return (
    <HeaderAction
      label="Key sounds"
      tooltip={on ? "Key sounds on" : "Key sounds off"}
      aria-pressed={on}
      onClick={() => updateSettings({ soundEnabled: !on })}>
      <SoundIcon on={on} />
    </HeaderAction>
  );
}
