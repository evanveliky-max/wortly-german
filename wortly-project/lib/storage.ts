// Reading and writing saved data, with the old-format migrations (moved from app/page.tsx). Every function
// takes the store (default localStorage), so migrations, backup and restore are unit-testable in memory.
// Key names and shapes must never change without a migration (AGENTS.md, Data and persistence).
import { ProgressMap, ProgressItem, Drill, RefreshSnapshots, SortSnapshots, PracticeSnapshots, SessionQueues, OrderSeeds, SessionScores, SessionHistoryEntry } from "@/app/types";
import { GOETHE_WORDS, VocabWord, Article } from "@/app/word-data";
import { inferLegacyStatus, normalizeAccuracyStats, normalizeAnswerStats } from "@/lib/progress";
import { sessionModeName } from "@/lib/labels";
import { STORAGE_KEYS, type KeyValueStore } from "@/lib/storage-keys";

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
export function persistWithBackup(key: string, value: unknown, store: KeyValueStore = localStorage) {
  const next = JSON.stringify(value);
  if (!next) return;
  const previous = store.getItem(key);
  if (hasSavedItems(previous)) {
    try {
      JSON.parse(previous!);
      store.setItem(`${key}-backup`, previous!);
    } catch {
      // Never replace a valid backup with malformed data.
    }
  }
  store.setItem(key, next);
}
export const isProgressRecord = (value: unknown): value is ProgressMap =>
  Boolean(value && typeof value === "object" && !Array.isArray(value));
export function restoreProgress(store: KeyValueStore = localStorage) {
  const current = store.getItem(STORAGE_KEYS.progress);
  const backup = store.getItem(STORAGE_KEYS.progressBackup);
  const currentParsed = parseStored<unknown>(current, null);
  const backupParsed = parseStored<unknown>(backup, null);
  if (
    hasSavedItems(current) &&
    !hasSavedItems(backup) &&
    isProgressRecord(currentParsed)
  )
    store.setItem(STORAGE_KEYS.progressBackup, current!);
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
  >>(store.getItem(STORAGE_KEYS.progressV3), {});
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
  persistWithBackup(STORAGE_KEYS.progress, normalized, store);
  return normalized;
}
export function restoreCustom(store: KeyValueStore = localStorage) {
  const current = store.getItem(STORAGE_KEYS.custom);
  const backup = store.getItem(STORAGE_KEYS.customBackup);
  if (hasSavedItems(current) && !hasSavedItems(backup))
    store.setItem(STORAGE_KEYS.customBackup, current!);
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
  }>>(store.getItem(STORAGE_KEYS.customV2), []);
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
  persistWithBackup(STORAGE_KEYS.custom, migrated, store);
  return migrated;
}
export function restoreRefreshSnapshots(store: KeyValueStore = localStorage): RefreshSnapshots {
  try {
    return JSON.parse(
      store.getItem(STORAGE_KEYS.refreshSessions) || "{}",
    );
  } catch {
    return {};
  }
}
export function restoreSortSnapshots(store: KeyValueStore = localStorage): SortSnapshots {
  try {
    return JSON.parse(store.getItem(STORAGE_KEYS.sortSessions) || "{}");
  } catch {
    return {};
  }
}
export function restorePracticeSnapshots(store: KeyValueStore = localStorage): PracticeSnapshots {
  try {
    return JSON.parse(
      store.getItem(STORAGE_KEYS.practiceSessions) || "{}",
    );
  } catch {
    return {};
  }
}
export function restoreSortQueues(store: KeyValueStore = localStorage): SessionQueues {
  try {
    return JSON.parse(store.getItem(STORAGE_KEYS.sortQueues) || "{}");
  } catch {
    return {};
  }
}
export function restorePracticeQueues(store: KeyValueStore = localStorage): SessionQueues {
  try {
    return JSON.parse(
      store.getItem(STORAGE_KEYS.practiceQueues) || "{}",
    );
  } catch {
    return {};
  }
}
export function restoreOrderSeeds(store: KeyValueStore = localStorage): OrderSeeds {
  try {
    return JSON.parse(store.getItem(STORAGE_KEYS.orderSeeds) || "{}");
  } catch {
    return {};
  }
}
export function restoreSessionScores(store: KeyValueStore = localStorage): SessionScores {
  try {
    return JSON.parse(store.getItem(STORAGE_KEYS.sessionScores) || "{}");
  } catch {
    return {};
  }
}
export function restoreSessionHistory(store: KeyValueStore = localStorage): SessionHistoryEntry[] {
  const saved = parseStored<unknown>(
    store.getItem(STORAGE_KEYS.sessionHistory),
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
