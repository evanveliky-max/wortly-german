// Characterisation tests for lib/storage.ts (recorded behaviour, written when the code moved out of page.tsx).
import { beforeEach, describe, expect, test } from "vitest";
import { installMemoryStorage } from "./memory-storage";
import { GOETHE_WORDS } from "@/app/word-data";
import {
  parseStored,
  persistWithBackup,
  restoreCustom,
  restoreOrderSeeds,
  restoreProgress,
  restoreSessionHistory,
  restoreSortQueues,
  slug,
} from "@/lib/storage";

let store: Map<string, string>;
beforeEach(() => {
  store = installMemoryStorage();
});

describe("parseStored", () => {
  test("missing or broken JSON gives the fallback", () => {
    expect(parseStored(null, 1)).toBe(1);
    expect(parseStored("", 1)).toBe(1);
    expect(parseStored("{", 1)).toBe(1);
    expect(parseStored('{"a":2}', {})).toEqual({ a: 2 });
  });
});

describe("persistWithBackup", () => {
  test("keeps the previous value as <key>-backup", () => {
    store.set("k", '{"a":1}');
    persistWithBackup("k", { a: 2 });
    expect(store.get("k")).toBe('{"a":2}');
    expect(store.get("k-backup")).toBe('{"a":1}');
  });
  test("an empty or broken previous value never replaces the backup", () => {
    store.set("k-backup", '{"old":1}');
    store.set("k", "{}");
    persistWithBackup("k", { a: 2 });
    expect(store.get("k-backup")).toBe('{"old":1}');
    store.set("k", "{broken");
    persistWithBackup("k", { a: 3 });
    expect(store.get("k-backup")).toBe('{"old":1}');
    expect(store.get("k")).toBe('{"a":3}');
  });
});

describe("restoreProgress", () => {
  const word = GOETHE_WORDS.find((w) => w.kind === "noun")!;

  test("nothing saved gives empty progress and saves it", () => {
    expect(restoreProgress()).toEqual({});
    expect(store.get("wortly-progress-v4")).toBe("{}");
  });

  test("migrates v3 progress by German slug", () => {
    store.set(
      "wortly-progress-v3",
      JSON.stringify({
        [`goethe-${slug(word.german)}`]: {
          seen: 3,
          earned: 5,
          possible: 6,
          lastEarned: 2,
          lastPossible: 2,
          correctModes: { meaning: true },
        },
      }),
    );
    const progress = restoreProgress();
    const item = progress[word.id];
    expect(item).toMatchObject({
      status: "learning",
      statsVersion: 2,
      seen: 2,
      correct: 1,
      mistakes: 1,
      accuracyCount: 2,
      lastPerfect: true,
      passed: { meaning: true },
    });
    expect(item.accuracySum).toBeCloseTo(5 / 3);
    expect(JSON.parse(store.get("wortly-progress-v4")!)).toEqual(progress);
  });

  test("broken current progress falls back to the backup", () => {
    store.set("wortly-progress-v4", "{broken");
    store.set(
      "wortly-progress-v4-backup",
      JSON.stringify({ [word.id]: { seen: 1, earned: 1, possible: 1, status: "known", statsVersion: 2, correct: 1, mistakes: 0, accuracySum: 1, accuracyCount: 1 } }),
    );
    expect(restoreProgress()[word.id]).toMatchObject({ status: "known", seen: 1 });
  });
});

describe("restoreCustom", () => {
  test("migrates v2 custom nouns into 'My words'", () => {
    store.set(
      "wortly-custom-v2",
      JSON.stringify([{ id: "c1", article: "der", singular: "Test", plural: "Tests", meaning: "test", topic: "x" }]),
    );
    expect(restoreCustom()).toEqual([
      { id: "c1", kind: "noun", german: "Test", article: "der", plural: "Tests", meaning: "test", topic: "My words", family: undefined, custom: true },
    ]);
    expect(store.has("wortly-custom-v3")).toBe(true);
  });
});

describe("session stores", () => {
  test("broken JSON gives an empty record", () => {
    store.set("wortly-sort-queues-v1", "{");
    store.set("wortly-order-seeds-v1", "nope");
    expect(restoreSortQueues()).toEqual({});
    expect(restoreOrderSeeds()).toEqual({});
  });

  test("history keeps only valid entries", () => {
    const good = {
      id: "x:1",
      mode: "recall",
      topic: "All words",
      startedAt: "2026-12-01T00:00:00Z",
      updatedAt: "2026-12-01T00:10:00Z",
      completed: 3,
      total: 10,
      score: { attempts: 3, correct: 2, withErrors: 1, accuracySum: 2.5 },
    };
    store.set(
      "wortly-session-history-v1",
      JSON.stringify([good, { ...good, mode: "nope" }, { ...good, updatedAt: "later" }, null]),
    );
    expect(restoreSessionHistory()).toEqual([good]);
  });
});
