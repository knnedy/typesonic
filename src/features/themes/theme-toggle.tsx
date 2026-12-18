"use client";

import { useTheme } from "next-themes";
import { HeaderAction } from "@/components/header-action";
import { ModeIcon } from "@/components/header-icons";

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  return (
    <HeaderAction
      label={dark ? "Switch to light" : "Switch to dark"}
      onClick={() => setTheme(dark ? "light" : "dark")}>
      <ModeIcon />
    </HeaderAction>
  );
}
