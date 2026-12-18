import { cn } from "@/lib/utils";

/** One sound wave, then the caret. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      strokeWidth={3}
      strokeLinecap="round"
      aria-hidden
      className={cn("size-5", className)}>
      <path d="M3 16c2.2-9 6.3-9 8.5 0s6.3 9 8.5 0" stroke="currentColor" />
      <path d="M26.5 5.5v21" className="stroke-sonic" />
    </svg>
  );
}
