import { useEffect, useState } from "react";
import { getElapsedMs, ghostIndex, type Session } from "@/engine";
import { useSession } from "./session-store";

const STEP_MS = 100;

/** Where your best run would be by now. Null when there is no race. */
export function useGhost(
  session: Session | null,
  pace: number[] | null
): number | null {
  const [index, setIndex] = useState(0);
  const running = session?.status === "running";

  useEffect(() => {
    if (!running || !pace) return;
    const move = () => {
      const { session: now } = useSession.getState();
      if (now) {
        setIndex(ghostIndex(pace, now.text, getElapsedMs(now, performance.now())));
      }
    };
    const timer = setInterval(move, STEP_MS);
    return () => {
      clearInterval(timer);
      setIndex(0);
    };
  }, [running, pace]);

  if (!session || !pace || session.status === "finished") return null;
  return running ? Math.min(index, session.text.length - 1) : 0;
}
