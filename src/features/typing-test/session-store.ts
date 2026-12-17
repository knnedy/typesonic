import { create } from "zustand";
import {
  advance,
  createSession,
  finish,
  getMetrics,
  pickText,
  secondsLeft,
  type as applyInput,
  type Metrics,
  type Session,
} from "@/engine";
import { recordResult, type Recorded } from "@/features/history/history-store";
import { useSettings } from "@/features/settings/settings-store";

const TICK_MS = 100;

export type Result = Metrics & Recorded & { duration: number };

type SessionState = {
  session: Session | null;
  secondsLeft: number;
  /** Updated once a second while typing, so it stays readable. */
  liveWpm: number | null;
  /** Set once the current session has finished. */
  result: Result | null;
};

export const useSession = create<SessionState>()(() => ({
  session: null,
  secondsLeft: 0,
  liveWpm: null,
  result: null,
}));

let ticker: ReturnType<typeof setInterval> | undefined;

export function startTest() {
  clearInterval(ticker);
  const { difficulty, duration } = useSettings.getState();
  const previous = useSession.getState().session?.text;
  useSession.setState({
    session: createSession({
      text: pickText(difficulty, { previous }),
      durationMs: duration * 1000,
    }),
    secondsLeft: duration,
    liveWpm: null,
    result: null,
  });
}

/** Drops the current test without saving anything. */
export function discardTest() {
  clearInterval(ticker);
  useSession.setState(useSession.getInitialState(), true);
}

export function typeInput(value: string) {
  const { session } = useSession.getState();
  if (!session) return;
  const next = applyInput(session, value, performance.now());
  if (session.status === "ready" && next.status === "running") {
    ticker = setInterval(tick, TICK_MS);
  }
  commit(session, next, { completed: true });
}

/** Ends a running test now and saves its result. */
export function stopTest() {
  const { session } = useSession.getState();
  if (session?.status !== "running") return;
  commit(session, finish(session, performance.now()), { completed: false });
}

function tick() {
  const { session } = useSession.getState();
  if (!session) return;
  const now = performance.now();
  commit(session, advance(session, now), { completed: true });
  const left = secondsLeft(session, now);
  if (left !== useSession.getState().secondsLeft) {
    const { wpm } = getMetrics(session, now);
    useSession.setState({ secondsLeft: left, liveWpm: wpm });
  }
}

function commit(before: Session, after: Session, how: { completed: boolean }) {
  if (after === before) return;
  if (after.status !== "finished") {
    useSession.setState({ session: after });
    return;
  }
  clearInterval(ticker);
  const { difficulty, duration } = useSettings.getState();
  const metrics = getMetrics(after);
  const recorded = recordResult(metrics, { difficulty, duration }, how);
  useSession.setState({
    session: after,
    result: { ...metrics, ...recorded, duration },
  });
}
