"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <Button
      variant="ghost"
      size="icon"
      title="Light or dark"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
      <Sun className="transition-[scale,rotate,opacity] duration-200 ease-snappy dark:scale-50 dark:-rotate-90 dark:opacity-0" />
      <Moon className="absolute scale-50 rotate-90 opacity-0 transition-[scale,rotate,opacity] duration-200 ease-snappy dark:scale-100 dark:rotate-0 dark:opacity-100" />
      <span className="sr-only">Switch between light and dark</span>
    </Button>
  );
}
