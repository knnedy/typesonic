import Link from "next/link";
import { ChartLine } from "lucide-react";
import { Mark } from "@/components/mark";
import { buttonVariants } from "@/components/ui/button";
import SettingsPanel from "@/features/settings/settings-panel";
import { SoundToggle } from "@/features/sounds/sound-toggle";
import ThemeToggle from "@/features/themes/theme-toggle";

export function SiteHeader() {
  return (
    <header className="relative z-40 transition-opacity duration-200 typing:pointer-events-none typing:opacity-0 typing:duration-600">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-md text-lg font-semibold tracking-tight">
          <Mark className="size-6" />
          TypeSonic
        </Link>
        <nav aria-label="Main" className="flex items-center gap-0.5">
          <Link
            href="/history"
            className={buttonVariants({ variant: "ghost", className: "mr-1" })}>
            <ChartLine />
            History
          </Link>
          <SoundToggle />
          <SettingsPanel />
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
