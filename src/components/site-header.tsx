import Link from "next/link";
import { ChartLine, Keyboard } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import ThemeToggle from "@/features/themes/theme-toggle";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Keyboard className="size-5" />
          </span>
          <span className="text-xl font-bold">TypeSonic</span>
        </Link>
        <div className="flex items-center gap-2">
          <Link href="/history" className={buttonVariants({ variant: "ghost" })}>
            <ChartLine />
            History
          </Link>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
