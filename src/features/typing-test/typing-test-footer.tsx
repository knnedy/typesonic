import { Award, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CardFooter } from "@/components/ui/card";
import { useHistory } from "@/features/history/history-store";
import { stopTest, useSession } from "@/features/typing-test/session-store";

const keyClass =
  "rounded border bg-background px-1.5 py-0.5 font-mono text-xs text-foreground";

export default function TypingTestFooter({
  onNewTest,
}: {
  onNewTest: () => void;
}) {
  const running = useSession((s) => s.session?.status === "running");
  const streak = useHistory((s) => s.streak);

  return (
    <CardFooter className="flex-wrap gap-3">
      {/* First after the typing field, so Tab then Enter starts a new test. */}
      <Button variant={running ? "outline" : "default"} onClick={onNewTest}>
        <RotateCcw />
        New test
      </Button>
      {running && (
        <Button variant="destructive" onClick={stopTest}>
          End test
        </Button>
      )}
      <p className="text-sm text-muted-foreground pointer-coarse:hidden">
        <kbd className={keyClass}>Tab</kbd> then{" "}
        <kbd className={keyClass}>Enter</kbd> for a new test
        {running && (
          <>
            , <kbd className={keyClass}>Esc</kbd> to end
          </>
        )}
      </p>
      {streak > 0 && (
        <div className="ml-auto flex items-center text-sm text-orange-600 dark:text-orange-400">
          <Award className="mr-1 size-4" />
          Streak: {streak}
        </div>
      )}
    </CardFooter>
  );
}
