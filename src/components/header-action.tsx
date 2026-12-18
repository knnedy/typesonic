"use client";

import type { ReactElement, ReactNode } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export const headerActionClass =
  "group/action inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground outline-none transition-[color,background-color,scale] duration-150 ease-snappy hover:bg-background/70 hover:text-foreground active:scale-[0.94] focus-visible:ring-2 focus-visible:ring-ring/60 aria-pressed:text-foreground";

/** An icon button in the header tray, named by a tooltip. */
export function HeaderAction({
  label,
  tooltip = label,
  render = <button type="button" />,
  children,
  ...props
}: {
  label: string;
  /** What the tooltip says, when it should add the state to the label. */
  tooltip?: string;
  /** The element to render, for actions that are another component's trigger. */
  render?: ReactElement;
  children: ReactNode;
  onClick?: () => void;
  "aria-pressed"?: boolean;
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={render}
        aria-label={label}
        className={headerActionClass}
        {...props}>
        {children}
      </TooltipTrigger>
      <TooltipContent side="bottom" sideOffset={8}>
        {tooltip}
      </TooltipContent>
    </Tooltip>
  );
}
