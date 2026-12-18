"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { TooltipProvider } from "@/components/ui/tooltip";
import SettingsPanel from "@/features/settings/settings-panel";
import { SoundToggle } from "@/features/sounds/sound-toggle";
import ThemeToggle from "@/features/themes/theme-toggle";
import { cn } from "@/lib/utils";

const PAGES = [
  { href: "/", name: "Test" },
  { href: "/history", name: "History" },
];

/** The pages and quick settings, in one tray like the option bar. */
export function SiteNav() {
  const path = usePathname();
  return (
    <TooltipProvider delay={400}>
      <nav
        aria-label="Main"
        className="flex items-center gap-1 rounded-xl bg-secondary/70 p-1 text-[13px] font-medium">
        {PAGES.map(({ href, name }) => {
          const current = path === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={current ? "page" : undefined}
              className={cn(
                "inline-flex h-8 items-center rounded-lg px-3 text-muted-foreground outline-none transition-[color,background-color,scale] duration-150 ease-snappy hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60 active:scale-[0.97]",
                current && "bg-background text-foreground shadow-xs"
              )}>
              {name}
            </Link>
          );
        })}
        <span aria-hidden className="mx-1 h-4 w-px bg-border" />
        <SoundToggle />
        <ThemeToggle />
        <SettingsPanel />
      </nav>
    </TooltipProvider>
  );
}
