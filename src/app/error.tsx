"use client";

import { useEffect } from "react";
import Link from "next/link";
import { StatusPage } from "@/components/status-page";
import { Button, buttonVariants } from "@/components/ui/button";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => console.error(error), [error]);

  return (
    <StatusPage
      typed="something "
      missed="borke"
      title="This page stopped working"
      description="Your results and settings are safe; they are saved separately. Try again, or go back to typing.">
      <Button onClick={retry}>Try again</Button>
      <Link href="/" className={buttonVariants({ variant: "ghost" })}>
        Back to typing
      </Link>
    </StatusPage>
  );
}
