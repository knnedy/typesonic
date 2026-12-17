import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { stepsBackWhileTyping } from "@/features/typing-test/focus-mode";
import { cn } from "@/lib/utils";
import { stopTest, useSession } from "@/features/typing-test/session-store";

function Key({ children }: { children: string }) {
  return (
    <kbd className="rounded-[5px] border border-b-2 bg-card px-1.5 py-px font-mono text-xs text-foreground">
      {children}
    </kbd>
  );
}

export default function TypingTestFooter({
  onNewTest,
  className,
}: {
  onNewTest: () => void;
  className?: string;
}) {
  const running = useSession((s) => s.session?.status === "running");

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm text-muted-foreground",
        stepsBackWhileTyping,
        className
      )}>
      {/* Right after the typing field, so Tab then Enter starts a new test. */}
      <Button variant="secondary" onClick={onNewTest}>
        <RotateCcw />
        New test
      </Button>
      {running && (
        <Button variant="ghost" onClick={stopTest}>
          End test
        </Button>
      )}
      <p className="flex items-center gap-1.5 pointer-coarse:hidden">
        <Key>Tab</Key>
        <Key>Enter</Key>
        <span className="mr-2">new test</span>
        <Key>Esc</Key>
        <span>end</span>
      </p>
    </div>
  );
}
