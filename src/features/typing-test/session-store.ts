import { create } from "zustand";
import {
  advance,
  createSession,
  extend,
  finish,
  getKeyStats,
  getMetrics,
  getPace,
  getTimeline,
  secondsLeft,
  type as applyInput,
  type Metrics,
  type Session,
  type TimelinePoint,
} from "@/engine";
import { contentKey } from "@/features/content/choices";
import { openDeck, type Deck, type Source } from "@/features/content/deck";
import {
  kindKey,
  recordResult,
  useHistory,
  type Recorded,
} from "@/features/history/history-store";
import { recordKeys } from "@/features/history/key-stats-store";
import { useSettings } from "@/features/settings/settings-store";

const TICK_MS = 100;
/** More text is added when fewer characters than this are left. */
const READ_AHEAD = 200;

export type Result = Metrics &
  Recorded & {
    /** The kind of content typed, as a `contentKey`. */
    content: string;
    duration: number;
    timeline: TimelinePoint[];
    /** Where the typed texts came from. */
    sources: Source[];
  };

type SessionState = {
  /** Null while texts are loading. */
  session: Session | null;
  loadFailed: boolean;
  secondsLeft: number;
  /** Updated once a second while typing, so it stays readable. */
  liveWpm: number | null;
  /** The pace of the best being raced, if any. */
  pace: number[] | null;
  /** Set once the current session has finished. */
  result: Result | null;
};

const EMPTY: SessionState = {
  session: null,
  loadFailed: false,
  secondsLeft: 0,
  liveWpm: null,
  pace: null,
  result: null,
};

export const useSession = create<SessionState>()(() => EMPTY);

/** What the current test is made of. Its settings can't change midway. */
type Test = {
  deck: Deck;
  content: string;
  duration: number;
  sources: { start: number; source: Source }[];
};

let test: Test | null = null;
let ticker: ReturnType<typeof setInterval> | undefined;

export function startTest() {
  clearInterval(ticker);
  // Asking for another text skips the one on screen.
  if (useSession.getState().session) test?.deck.markUsed();

  const settings = useSettings.getState();
  const { duration } = settings;
  const current: Test = {
    deck: openDeck(settings),
    content: contentKey(settings),
    duration,
    sources: [],
  };
  test = current;
  const pace = settings.ghost
    ? (useHistory.getState().paces[kindKey(current)] ?? null)
    : null;
  const begin = () => {
    const session = addText(
      createSession({
        text: "",
        durationMs: duration * 1000,
        accentsOptional: !settings.exactAccents,
      }),
      current
    );
    if (!session.text) return false;
    useSession.setState({ ...EMPTY, session, secondsLeft: duration, pace });
    return true;
  };
  if (begin()) return;

  useSession.setState({ ...EMPTY, secondsLeft: duration });
  current.deck.load().then(
    () => void (test === current && begin()),
    (error) => {
      console.warn("Could not load texts:", error);
      if (test === current) useSession.setState({ loadFailed: true });
    }
  );
}

/** Drops the current test without saving anything. */
export function discardTest() {
  clearInterval(ticker);
  test = null;
  useSession.setState(EMPTY);
}

export function typeInput(value: string) {
  const { session } = useSession.getState();
  if (!session || !test) return;
  const next = applyInput(session, value, performance.now());
  if (session.status === "ready" && next.status === "running") {
    ticker = setInterval(tick, TICK_MS);
    test.deck.markUsed();
  }
  commit(session, addText(next, test), { completed: true });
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

/** Tops the text up so there is always enough left to read ahead. */
function addText(session: Session, { deck, sources }: Test): Session {
  if (session.status === "finished") return session;
  let added = false;
  while (session.text.length - session.input.length < READ_AHEAD) {
    const piece = deck.next();
    if (!piece) break;
    const gap = session.text ? deck.separator : "";
    if (piece.source) {
      sources.push({
        start: session.text.length + gap.length,
        source: piece.source,
      });
    }
    session = extend(session, gap + piece.text);
    added = true;
  }
  if (added && session.status === "running") deck.markUsed();
  return session;
}

function commit(before: Session, after: Session, how: { completed: boolean }) {
  if (after === before) return;
  if (after.status !== "finished" || !test) {
    useSession.setState({ session: after });
    return;
  }
  clearInterval(ticker);
  const { content, duration, sources } = test;
  const metrics = getMetrics(after);
  const timeline = getTimeline(after);
  const recorded = recordResult(
    metrics,
    { content, duration },
    {
      // Practice follows your weak keys, so its speeds don't compare.
      completed: how.completed && content !== "practice",
      pace: getPace(timeline),
    }
  );
  recordKeys(getKeyStats(after));
  test.deck.stoppedAt?.(after.input.length);
  const reached = sources
    .filter(({ start }) => start < after.input.length)
    .map(({ source }): [string, Source] => [source.url, source]);
  useSession.setState({
    session: after,
    result: {
      ...metrics,
      ...recorded,
      content,
      duration,
      timeline,
      sources: [...new Map(reached).values()],
    },
  });
}
