import type { ReactNode } from "react";

/** A page that explains why there's nothing here, typed out like a test. */
export function StatusPage({
  typed,
  missed,
  title,
  description,
  children,
}: {
  /** The start of the line, typed correctly. */
  typed: string;
  /** The rest of the line, typed wrong. */
  missed: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-4 py-24 sm:px-6">
      <p aria-hidden className="font-type text-2xl sm:text-3xl">
        <span className="text-foreground">{typed}</span>
        <span className="text-mistake underline decoration-mistake/50 underline-offset-[6px]">
          {missed}
        </span>
        <span className="ml-px inline-block h-[1.1em] w-0.5 translate-y-[0.18em] animate-pulse rounded-full bg-sonic motion-reduce:animate-none" />
      </p>
      <h1 className="mt-10 text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-2 text-muted-foreground">{description}</p>
      <div className="mt-8 flex flex-wrap items-center gap-3">{children}</div>
    </main>
  );
}
