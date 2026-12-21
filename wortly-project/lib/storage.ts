// Reading and writing saved data in localStorage, with the old-format migrations (moved from app/page.tsx).
// Key names and shapes must never change without a migration (AGENTS.md, Data and persistence).
import { ProgressMap, ProgressItem, Drill, RefreshSnapshots, SortSnapshots, PracticeSnapshots, SessionQueues, OrderSeeds, SessionScores, SessionHistoryEntry } from "@/app/types";
import { GOETHE_WORDS, VocabWord, Article } from "@/app/word-data";
import { inferLegacyStatus, normalizeAccuracyStats, normalizeAnswerStats } from "@/lib/progress";
import { sessionModeName } from "@/lib/labels";

export const slug = (s: string) =>
  s
    .toLocaleLowerCase("de-DE")
    .replace(/[^a-zäöüß0-9]+/g, "-")
    .replace(/^-|-$/g, "");
export const hasSavedItems = (raw: string | null) =>
  Boolean(raw && raw !== "{}" && raw !== "[]");
export function parseStored<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}
export function persistWithBackup(key: string, value: unknown) {
  const next = JSON.stringify(value);
  if (!next) return;
  const previous = localStorage.getItem(key);
  if (hasSavedItems(previous)) {
    try {
      JSON.parse(previous!);
      localStorage.setItem(`${key}-backup`, previous!);
    } catch {
      // Never replace a valid backup with malformed data.
    }
  }
  localStorage.setItem(key, next);
}
export const isProgressRecord = (value: unknown): value is ProgressMap =>
  Boolean(value && typeof value === "object" && !Array.isArray(value));
export function restoreProgress() {
  const current = localStorage.getItem("wortly-progress-v4");
  const backup = localStorage.getItem("wortly-progress-v4-backup");
  const currentParsed = parseStored<unknown>(current, null);
  const backupParsed = parseStored<unknown>(backup, null);
  if (
    hasSavedItems(current) &&
    !hasSavedItems(backup) &&
    isProgressRecord(currentParsed)
  )
    localStorage.setItem("wortly-progress-v4-backup", current!);
  const migrated: ProgressMap =
    hasSavedItems(current) && isProgressRecord(currentParsed)
      ? currentParsed
      : isProgressRecord(backupParsed)
        ? backupParsed
        : {};
  const legacy = parseStored<Record<
    string,
    ProgressItem & {
      correctModes?: Partial<Record<Drill, boolean>>;
      lastEarned?: number;
      lastPossible?: number;
    }
  >>(localStorage.getItem("wortly-progress-v3"), {});
  for (const [oldId, item] of Object.entries(legacy)) {
    const oldSlug = oldId.replace(/^goethe-/, "");
    const word =
      GOETHE_WORDS.find((w) => slug(w.german) === oldSlug) ||
      GOETHE_WORDS.find((w) => w.id === oldId);
    if (!word) continue;
    if (!migrated[word.id])
      migrated[word.id] = {
        seen: item.seen || 0,
        earned: item.earned || 0,
        possible: item.possible || 0,
        lastPerfect:
          item.lastPerfect ??
          (item.lastPossible === undefined
            ? undefined
            : item.lastEarned === item.lastPossible),
        passed: item.passed || item.correctModes || {},
      };
  }
  const normalized = Object.fromEntries(
    Object.entries(migrated).map(([id, item]) => {
      const word = GOETHE_WORDS.find((candidate) => candidate.id === id);
      const status = item.status ?? inferLegacyStatus(word, item);
      return [
        id,
        normalizeAccuracyStats(
          normalizeAnswerStats({
            ...item,
            // Freeze the old visible status once. Future answer results never
            // infer a new status from correctness alone.
            status,
          }),
        ),
      ];
    }),
  ) as ProgressMap;
  persistWithBackup("wortly-progress-v4", normalized);
  return normalized;
}
export function restoreCustom() {
  const current = localStorage.getItem("wortly-custom-v3");
  const backup = localStorage.getItem("wortly-custom-v3-backup");
  if (hasSavedItems(current) && !hasSavedItems(backup))
    localStorage.setItem("wortly-custom-v3-backup", current!);
  const saved = hasSavedItems(current)
    ? parseStored<VocabWord[]>(current, parseStored<VocabWord[]>(backup, []))
    : parseStored<VocabWord[]>(backup, []);
  const legacy = parseStored<Array<{
    id: string;
    article: Article;
    singular: string;
    plural: string;
    meaning: string;
    topic: string;
    family?: string;
    custom?: boolean;
  }>>(localStorage.getItem("wortly-custom-v2"), []);
  const existing = new Set(saved.map((w) => w.id));
  const migrated = [
    ...saved,
    ...legacy
      .filter((w) => !existing.has(w.id))
      .map((w) => ({
        id: w.id,
        kind: "noun" as const,
        german: w.singular,
        article: w.article,
        plural: w.plural,
        meaning: w.meaning,
        topic: "My words",
        family: w.family,
        custom: true,
      })),
  ];
  persistWithBackup("wortly-custom-v3", migrated);
  return migrated;
}
export function restoreRefreshSnapshots(): RefreshSnapshots {
  try {
    return JSON.parse(
      localStorage.getItem("wortly-refresh-sessions-v1") || "{}",
    );
  } catch {
    return {};
  }
}
export function restoreSortSnapshots(): SortSnapshots {
  try {
    return JSON.parse(localStorage.getItem("wortly-sort-sessions-v1") || "{}");
  } catch {
    return {};
  }
}
export function restorePracticeSnapshots(): PracticeSnapshots {
  try {
    return JSON.parse(
      localStorage.getItem("wortly-practice-sessions-v1") || "{}",
    );
  } catch {
    return {};
  }
}
export function restoreSortQueues(): SessionQueues {
  try {
    return JSON.parse(localStorage.getItem("wortly-sort-queues-v1") || "{}");
  } catch {
    return {};
  }
}
export function restorePracticeQueues(): SessionQueues {
  try {
    return JSON.parse(
      localStorage.getItem("wortly-practice-queues-v1") || "{}",
    );
  } catch {
    return {};
  }
}
export function restoreOrderSeeds(): OrderSeeds {
  try {
    return JSON.parse(localStorage.getItem("wortly-order-seeds-v1") || "{}");
  } catch {
    return {};
  }
}
export function restoreSessionScores(): SessionScores {
  try {
    return JSON.parse(localStorage.getItem("wortly-session-scores-v1") || "{}");
  } catch {
    return {};
  }
}
export function restoreSessionHistory(): SessionHistoryEntry[] {
  const saved = parseStored<unknown>(
    localStorage.getItem("wortly-session-history-v1"),
    null,
  );
  return Array.isArray(saved)
    ? saved.filter(
        (entry): entry is SessionHistoryEntry =>
          !!entry &&
          typeof entry.id === "string" &&
          typeof entry.topic === "string" &&
          typeof entry.mode === "string" &&
          entry.mode in sessionModeName &&
          typeof entry.startedAt === "string" &&
          typeof entry.updatedAt === "string" &&
          !Number.isNaN(Date.parse(entry.updatedAt)) &&
          Number.isFinite(entry.total) &&
          Number.isFinite(entry.completed) &&
          !!entry.score &&
          Number.isFinite(entry.score.attempts) &&
          Number.isFinite(entry.score.correct) &&
          Number.isFinite(entry.score.withErrors) &&
          Number.isFinite(entry.score.accuracySum),
      )
    : [];
}
