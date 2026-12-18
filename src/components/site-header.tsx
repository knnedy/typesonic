import Link from "next/link";
import { Mark } from "@/components/mark";
import { SiteNav } from "@/components/site-nav";

export function SiteHeader() {
  return (
    <header className="relative z-40 transition-opacity duration-200 typing:pointer-events-none typing:opacity-0 typing:duration-600">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-md text-lg font-semibold tracking-tight">
          <Mark className="size-6" />
          <span className="max-[25rem]:sr-only">TypeSonic</span>
        </Link>
        <SiteNav />
      </div>
    </header>
  );
}
