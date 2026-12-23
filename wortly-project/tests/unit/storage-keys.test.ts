import { expect, test } from "vitest";
import { DATA_KEYS } from "@/lib/backup";
import { STORAGE_KEYS } from "@/lib/storage-keys";

// Frozen list. If this test fails you changed which data is saved and backed up.
// Existing users have data under these names: add a migration first, then update this list.
const EXPECTED = [
  "wortly-progress-v4",
  "wortly-progress-v4-backup",
  "wortly-custom-v3",
  "wortly-custom-v3-backup",
  "wortly-word-edits-v1",
  "wortly-word-edits-v1-backup",
  "wortly-tips-v2",
  "wortly-hints-v1",
  "wortly-view-v1",
  "wortly-refresh-sessions-v1",
  "wortly-sort-sessions-v1",
  "wortly-sort-queues-v1",
  "wortly-practice-sessions-v1",
  "wortly-practice-queues-v1",
  "wortly-order-seeds-v1",
  "wortly-session-scores-v1",
  "wortly-session-history-v1",
  "wortly-session-history-v1-backup",
];

test("storage keys frozen", () => {
  expect([...DATA_KEYS], "storage keys changed: add a migration and update this test").toEqual(EXPECTED);
});

// The whole key table, frozen the same way (device-only keys and old formats included).
test("STORAGE_KEYS frozen, and the backup keys come from it", () => {
  expect(STORAGE_KEYS).toEqual({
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
    progressV3: "wortly-progress-v3",
    customV2: "wortly-custom-v2",
    fx: "wortly-fx-v1",
    perch: "wortly-perch-v1",
    knownAfter: "wortly-known-after-v1",
    practiceAfter: "wortly-practice-after-v1",
    locale: "wortly-locale",
    localeUserSelected: "wortly-locale-user-selected",
    tutorial: "wortly-tutorial-v1",
    desktopOk: "wortly-desktop-ok-v1",
    preImportBackup: "wortly-pre-import-backup-v1",
    picturePrefix: "wortly-img-v1-",
  });
  const values: string[] = Object.values(STORAGE_KEYS);
  expect(new Set(values).size).toBe(values.length);
  for (const key of DATA_KEYS) expect(values).toContain(key);
});
