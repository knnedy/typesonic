import Link from "next/link";
import { GithubIcon } from "@/components/github-icon";
import { buttonVariants } from "@/components/ui/button";

const linkClass = buttonVariants({ variant: "ghost", size: "sm" });

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t bg-muted/30">
      <nav
        aria-label="Footer"
        className="container mx-auto flex items-center justify-center gap-4 px-4 py-6">
        <Link href="/about" className={linkClass}>
          About
        </Link>
        <a href="https://github.com/knnedy/type-sonic" className={linkClass}>
          <GithubIcon />
          GitHub
        </a>
      </nav>
    </footer>
  );
}
