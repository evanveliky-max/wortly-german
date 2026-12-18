import { expect, test } from "vitest";
import { DATA_KEYS } from "@/lib/backup";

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
