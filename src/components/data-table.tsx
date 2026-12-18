import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** `hidden` keeps the name for screen readers only; `wide` columns skip phones. */
export type Column = {
  name: string;
  numeric?: boolean;
  hidden?: boolean;
  wide?: boolean;
};

/** A plain, readable table: quiet headers, hairline rows, aligned numbers. */
export function DataTable({
  columns,
  rows,
  className,
  style,
}: {
  columns: Column[];
  rows: { key: string | number; cells: ReactNode[] }[];
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={cn("overflow-auto", className)}
      style={style}>
      <table className="w-full text-sm tabular-nums">
        <thead className="sticky top-0 bg-background">
          <tr>
            {columns.map((column) => (
              <th
                key={column.name}
                scope="col"
                className={cn(
                  "border-b px-3 pt-1 pb-2 text-xs font-medium whitespace-nowrap text-muted-foreground first:pl-0 last:pr-0",
                  column.numeric ? "text-right" : "text-left",
                  column.wide && "max-sm:hidden"
                )}>
                {column.hidden ? (
                  <span className="sr-only">{column.name}</span>
                ) : (
                  column.name
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.key}
              className="border-b border-border/50 transition-colors last:border-0 hover:bg-secondary/40">
              {row.cells.map((cell, i) => (
                <td
                  key={i}
                  className={cn(
                    "px-3 py-2 align-middle whitespace-nowrap first:pl-0 last:pr-0",
                    columns[i].numeric && "text-right",
                    columns[i].wide && "max-sm:hidden"
                  )}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Switches a figure between its picture and its table. */
export function ViewSwitch<V extends string>({
  value,
  options,
  onChange,
}: {
  value: V;
  options: Record<V, string>;
  onChange: (value: V) => void;
}) {
  return (
    <span className="inline-flex rounded-lg bg-secondary/70 p-0.5 text-xs font-medium">
      {(Object.entries(options) as [V, string][]).map(([key, name]) => (
        <button
          key={key}
          type="button"
          aria-pressed={value === key}
          onClick={() => onChange(key)}
          className={cn(
            "rounded-md px-2.5 py-1 text-muted-foreground transition-[color,background-color,scale] duration-150 ease-snappy outline-none hover:text-foreground active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-ring/60",
            value === key && "bg-background text-foreground shadow-xs"
          )}>
          {name}
        </button>
      ))}
    </span>
  );
}
