"use client";

import { HeaderAction } from "@/components/header-action";
import { SoundIcon } from "@/components/header-icons";
import { updateSettings, useSettings } from "@/features/settings/settings-store";
import { useHydrated } from "@/lib/use-hydrated";

export function SoundToggle() {
  const saved = useSettings((s) => s.soundEnabled);
  // Saved settings only exist in the browser: show the default until then.
  const on = useHydrated() ? saved : true;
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
