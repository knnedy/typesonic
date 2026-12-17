import { Award, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CardFooter } from "@/components/ui/card";
import { useHistory } from "@/features/history/history-store";
import {
  startTest,
  stopTest,
  useSession,
} from "@/features/typing-test/session-store";

export default function TypingTestFooter() {
  const status = useSession((s) => s.session?.status);
  const streak = useHistory((s) => s.streak);
  if (!status && streak === 0) return null;

  return (
    <CardFooter className="justify-between">
      {status === "finished" && (
        <Button onClick={startTest}>
          <RotateCcw />
          Restart Test
        </Button>
      )}
      {(status === "ready" || status === "running") && (
        <Button variant="destructive" onClick={stopTest}>
          End Test
        </Button>
      )}
      {streak > 0 && (
        <div className="ml-auto flex items-center text-sm text-orange-600 dark:text-orange-400">
          <Award className="mr-1 size-4" />
          Streak: {streak}
        </div>
      )}
    </CardFooter>
  );
}
