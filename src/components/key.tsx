/** A keyboard key, as named in shortcut hints. */
export function Key({ children }: { children: string }) {
  return (
    <kbd className="rounded-[5px] border border-b-2 bg-card px-1.5 py-px font-mono text-xs text-foreground">
      {children}
    </kbd>
  );
}
