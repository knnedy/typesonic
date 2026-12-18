"use client";

import { useTheme } from "next-themes";
import { HeaderAction } from "@/components/header-action";
import { ModeIcon } from "@/components/header-icons";

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  return (
    // The mode is only known in the browser, so only the tooltip names it.
    <HeaderAction
      label="Light or dark"
      tooltip={dark ? "Switch to light" : "Switch to dark"}
      onClick={() => setTheme(dark ? "light" : "dark")}>
      <ModeIcon />
    </HeaderAction>
  );
}
