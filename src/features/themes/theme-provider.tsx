"use client";

import * as React from "react";
import { useSettings } from "@/features/settings/settings-store";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ThemeProviderProps } from "next-themes";

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  const theme = useSettings((s) => s.theme);
  React.useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  return (
    <NextThemesProvider storageKey="typesonic:color-mode" {...props}>
      {children}
    </NextThemesProvider>
  );
}
