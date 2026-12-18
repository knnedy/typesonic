import Link from "next/link";
import { GithubIcon } from "@/components/github-icon";

const linkClass =
  "rounded-sm underline-offset-4 transition-colors hover:text-foreground hover:underline";

export function SiteFooter() {
  return (
    <footer className="mt-auto transition-opacity duration-200 typing:pointer-events-none typing:opacity-0 typing:duration-600">
      <nav
        aria-label="Footer"
        className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-6 text-sm text-muted-foreground sm:px-6">
        <span>Typing test and trainer</span>
        <span className="flex items-center gap-5">
          <Link href="/about" className={linkClass}>
            About
          </Link>
          <a
            href="https://github.com/knnedy/type-sonic"
            className={`flex items-center gap-1.5 ${linkClass}`}>
            <GithubIcon className="size-4" />
            GitHub
          </a>
        </span>
      </nav>
    </footer>
  );
}
