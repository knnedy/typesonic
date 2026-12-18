import { cn } from "@/lib/utils";

// Drawn to match the mark: 20px grid, 1.75 stroke, round ends.
const stroke = {
  viewBox: "0 0 20 20",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  className: "size-[18px]",
};

/** A speaker with the mark's wave, which flattens to a line when muted. */
export function SoundIcon({ on }: { on: boolean }) {
  return (
    <svg {...stroke}>
      <path d="M2.5 8.25h2L7.5 5.5v9l-3-2.75h-2z" />
      <path
        d="M10.25 10c1-4 2.1-4 3.1 0s2.1 4 3.1 0"
        vectorEffect="non-scaling-stroke"
        className={cn(
          "origin-center transition-[scale,opacity] duration-200 ease-snappy [transform-box:fill-box]",
          !on && "scale-y-[0.06] opacity-60"
        )}
      />
    </svg>
  );
}

/** Half light, half dark; the lit half swaps with the mode. */
export function ModeIcon() {
  const half = "transition-opacity duration-200 ease-snappy";
  return (
    <svg {...stroke}>
      <circle cx="10" cy="10" r="6.75" />
      <path
        d="M10 3.25a6.75 6.75 0 0 0 0 13.5z"
        fill="currentColor"
        className={cn(half, "dark:opacity-0")}
      />
      <path
        d="M10 3.25a6.75 6.75 0 0 1 0 13.5z"
        fill="currentColor"
        className={cn(half, "opacity-0 dark:opacity-100")}
      />
    </svg>
  );
}

/** Two sliders; the knobs slide when the button is hovered. */
export function SettingsIcon() {
  const knob =
    "transition-[translate] duration-200 ease-snappy motion-reduce:transition-none";
  return (
    <svg {...stroke}>
      <path d="M3 6.5h14M3 13.5h14" />
      <circle
        cx="7"
        cy="6.5"
        r="2"
        fill="currentColor"
        className={cn(knob, "group-hover/action:translate-x-[5px]")}
      />
      <circle
        cx="13"
        cy="13.5"
        r="2"
        fill="currentColor"
        className={cn(knob, "group-hover/action:-translate-x-[5px]")}
      />
    </svg>
  );
}
