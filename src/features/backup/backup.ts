import {
  parseProgress,
  useProgress,
} from "@/features/content/progress-store";
import { mergeTexts, parseTexts, useTexts } from "@/features/content/texts-store";
import {
  MAX_ENTRIES,
  parseHistory,
  useHistory,
} from "@/features/history/history-store";
import {
  parseKeyStats,
  useKeyStats,
} from "@/features/history/key-stats-store";
import { parseSettings, useSettings } from "@/features/settings/settings-store";
import { isRecord } from "@/lib/storage";

const FORMAT = 1;

/** Everything saved in this browser, as the text of a file. */
export function createBackup(): string {
  return JSON.stringify({
    app: "typesonic",
    format: FORMAT,
    createdAt: new Date().toISOString(),
    settings: useSettings.getState(),
    history: useHistory.getState(),
    keys: useKeyStats.getState(),
    progress: useProgress.getState(),
    texts: useTexts.getState(),
  });
}

/**
 * Adds a backup to what is already here, so nothing is lost and loading the
 * same file twice changes nothing. Returns how many results were new.
 */
export function restoreBackup(text: string): number {
  const backup = read(text);

  const settings = parseSettings(backup.settings);
  if (settings) useSettings.setState(settings);

  const progress = parseProgress(backup.progress);
  if (progress && total(progress.used) > total(useProgress.getState().used)) {
    useProgress.setState(progress, true);
  }

  mergeTexts(parseTexts(backup.texts)?.texts ?? []);

  // Key totals can't be told apart, so keep whichever side knows more.
  const saved = parseKeyStats(backup.keys)?.keys ?? {};
  const keys = { ...useKeyStats.getState().keys };
  for (const [key, totals] of Object.entries(saved)) {
    if (totals[0] > (keys[key]?.[0] ?? 0)) keys[key] = totals;
  }
  useKeyStats.setState({ keys });

  return mergeHistory(backup.history);
}

function mergeHistory(value: unknown): number {
  const saved = parseHistory(value);
  if (!saved) return 0;
  const { entries, bests, paces, streak } = useHistory.getState();
  const known = new Set(entries.map((entry) => entry.id));
  const added = saved.entries.filter((entry) => !known.has(entry.id));
  const merged = { bests: { ...bests }, paces: { ...paces } };
  for (const [kind, wpm] of Object.entries(saved.bests)) {
    if (wpm <= (bests[kind] ?? 0)) continue;
    merged.bests[kind] = wpm;
    // Without its own pace, the old one would belong to a slower run.
    if (saved.paces[kind]) merged.paces[kind] = saved.paces[kind];
    else delete merged.paces[kind];
  }
  useHistory.setState({
    entries: [...entries, ...added]
      .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
      .slice(0, MAX_ENTRIES),
    ...merged,
    streak: entries.length ? streak : saved.streak,
  });
  return added.length;
}

function read(text: string): Record<string, unknown> {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new Error("This file is not a TypeSonic backup.");
  }
  if (!isRecord(value) || value.app !== "typesonic") {
    throw new Error("This file is not a TypeSonic backup.");
  }
  if (value.format !== FORMAT) {
    throw new Error("This backup was made by a newer version of TypeSonic.");
  }
  return value;
}

const total = (used: Record<string, number>) =>
  Object.values(used).reduce((sum, n) => sum + n, 0);
