// Every localStorage key Wortly uses, in one place (Dependency Inversion: code asks for a key by name, and
// lib functions take the store as a parameter). VALUES NEVER CHANGE without a migration: existing users
// have data under these names. storage-keys.test.ts freezes the whole table.
export const STORAGE_KEYS = {
  // Saved data, in the backup (DATA_KEYS, same order).
  progress: "wortly-progress-v4",
  progressBackup: "wortly-progress-v4-backup",
  custom: "wortly-custom-v3",
  customBackup: "wortly-custom-v3-backup",
  wordEdits: "wortly-word-edits-v1",
  wordEditsBackup: "wortly-word-edits-v1-backup",
  tips: "wortly-tips-v2",
  hints: "wortly-hints-v1",
  view: "wortly-view-v1",
  refreshSessions: "wortly-refresh-sessions-v1",
  sortSessions: "wortly-sort-sessions-v1",
  sortQueues: "wortly-sort-queues-v1",
  practiceSessions: "wortly-practice-sessions-v1",
  practiceQueues: "wortly-practice-queues-v1",
  orderSeeds: "wortly-order-seeds-v1",
  sessionScores: "wortly-session-scores-v1",
  sessionHistory: "wortly-session-history-v1",
  sessionHistoryBackup: "wortly-session-history-v1-backup",
  // Old formats, read once by the migrations in lib/storage.ts.
  progressV3: "wortly-progress-v3",
  customV2: "wortly-custom-v2",
  // This device only, not in the backup.
  fx: "wortly-fx-v1",
  perch: "wortly-perch-v1",
  knownAfter: "wortly-known-after-v1",
  practiceAfter: "wortly-practice-after-v1",
  locale: "wortly-locale",
  localeUserSelected: "wortly-locale-user-selected",
  tutorial: "wortly-tutorial-v1",
  desktopOk: "wortly-desktop-ok-v1",
  preImportBackup: "wortly-pre-import-backup-v1",
  /** Own photos: one key per word, `wortly-img-v1-<wordId>` (added to the backup by prefix). */
  picturePrefix: "wortly-img-v1-",
} as const;

/** What the lib functions need from a store; `localStorage` is one, an in-memory map in tests is another. */
export type KeyValueStore = Pick<Storage, "getItem" | "setItem" | "removeItem">;
