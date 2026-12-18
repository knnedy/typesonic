"use client";

import type { ComponentProps, ReactNode } from "react";
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { ChevronDown } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

/** Quiet text items, active in the brand colour. Shared by every item. */
const item =
  "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md px-2.5 whitespace-nowrap text-muted-foreground outline-none transition-[color,scale] duration-150 ease-snappy hover:text-foreground active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-ring/60 disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-3.5 [&_svg]:shrink-0";
const active = "text-sonic hover:text-sonic";

/** One slim row that holds every option; it scrolls sideways when too wide. */
export function OptionBar({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "relative left-1/2 flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center overflow-x-auto rounded-xl bg-secondary/70 px-1.5 py-1 text-[13px] font-medium [scrollbar-width:none]",
        className
      )}
      {...props}
    />
  );
}

export function BarDivider() {
  return <span aria-hidden className="mx-1.5 h-4 w-px shrink-0 bg-border" />;
}

export function BarGroup({ className, ...props }: ComponentProps<"div">) {
  return (
    <div className={cn("flex shrink-0 items-center", className)} {...props} />
  );
}

/** A button, or an on and off switch when `on` is given. */
export function BarButton({
  on,
  className,
  ...props
}: ComponentProps<"button"> & { on?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      className={cn(item, on && active, className)}
      {...props}
    />
  );
}

export function BarText({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn(item, "pointer-events-none", className)}
      {...props}
    />
  );
}

/** Picks one of a few values; each shows as an item. */
export function BarTabs<V extends string | number>({
  label,
  value,
  options,
  disabled,
  onChange,
}: {
  label: string;
  value: V;
  /** Value, what it shows, and a fuller name for screen readers. */
  options: { value: V; content: ReactNode; label?: string }[];
  disabled?: boolean;
  onChange: (value: V) => void;
}) {
  return (
    <TabsPrimitive.Root
      value={value}
      onValueChange={(next: V) => onChange(next)}>
      <TabsPrimitive.List aria-label={label} className="flex items-center">
        {options.map((option) => (
          <TabsPrimitive.Tab
            key={option.value}
            value={option.value}
            disabled={disabled}
            aria-label={option.label}
            className={cn(item, "data-active:text-sonic data-active:hover:text-sonic")}>
            {option.content}
          </TabsPrimitive.Tab>
        ))}
      </TabsPrimitive.List>
    </TabsPrimitive.Root>
  );
}

/** For longer lists, such as code languages. */
export function BarSelect<K extends string>({
  label,
  value,
  options,
  disabled,
  onChange,
}: {
  label: string;
  value: K;
  options: Record<K, string>;
  disabled?: boolean;
  onChange: (value: K) => void;
}) {
  return (
    <Select
      value={value}
      items={options}
      disabled={disabled}
      onValueChange={(next) => next && onChange(next)}>
      <SelectTrigger
        aria-label={label}
        className={cn(
          item,
          active,
          "h-8 border-0 bg-transparent shadow-none dark:bg-transparent dark:hover:bg-transparent [&>svg:last-child]:hidden"
        )}>
        <SelectValue />
        <ChevronDown className="opacity-60" />
      </SelectTrigger>
      <SelectContent
        alignItemWithTrigger={false}
        align="start"
        sideOffset={8}
        className="w-auto min-w-44 rounded-xl p-1">
        {(Object.entries(options) as [K, string][]).map(([key, name]) => (
          <SelectItem key={key} value={key}>
            {name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
