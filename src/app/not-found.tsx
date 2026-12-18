import type { Metadata } from "next";
import Link from "next/link";
import { StatusPage } from "@/components/status-page";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <StatusPage
      typed="this page "
      missed="doesnt exsit"
      title="Page not found"
      description="There is nothing at this address. It may have moved, or the link has a typo.">
      <Link href="/" className={buttonVariants()}>
        Back to typing
      </Link>
      <Link href="/history" className={buttonVariants({ variant: "ghost" })}>
        Your history
      </Link>
    </StatusPage>
  );
}
