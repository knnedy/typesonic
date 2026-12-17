import { cn } from "@/lib/utils";

/** Four bars of a sound wave, as typed. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden
      className={cn("size-5 fill-sonic", className)}>
      <rect x="2" y="8" width="3" height="6" rx="1.5" />
      <rect x="6.5" y="3" width="3" height="14" rx="1.5" />
      <rect x="11" y="6" width="3" height="10" rx="1.5" />
      <rect x="15.5" y="9" width="3" height="4" rx="1.5" />
    </svg>
  );
}
