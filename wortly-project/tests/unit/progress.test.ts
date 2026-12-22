// Characterisation tests for lib/progress.ts.
import { describe, expect, test } from "vitest";
import { GOETHE_WORDS } from "@/app/word-data";
import { answerAccuracy, inferLegacyStatus, normalizeAnswerStats, required, state } from "@/lib/progress";

const noun = GOETHE_WORDS.find((w) => w.kind === "noun" && w.plural && w.plural !== "—")!;
const verb = GOETHE_WORDS.find((w) => !!w.conjugation)!;

describe("progress", () => {
  test("required drills depend on the word", () => {
    expect(required(noun)).toEqual(["meaning", "recall", "forms"]);
    expect(required(verb)).toEqual(["meaning", "recall", "conjugation"]);
  });

  test("legacy status", () => {
    expect(inferLegacyStatus(noun, undefined)).toBe("new");
    expect(inferLegacyStatus(noun, { seen: 1, earned: 1, possible: 1, known: true })).toBe("known");
    expect(inferLegacyStatus(noun, { seen: 1, earned: 0, possible: 1, lastPerfect: false })).toBe("needs");
    expect(inferLegacyStatus(noun, { seen: 1, earned: 1, possible: 1, passed: { meaning: true, recall: true, forms: true } })).toBe("known");
    expect(inferLegacyStatus(noun, { seen: 1, earned: 1, possible: 1, passed: { meaning: true } })).toBe("learning");
  });

  test("a saved status wins", () => {
    expect(state(noun, { seen: 0, earned: 0, possible: 0, status: "needs" })).toBe("needs");
  });

  test("accuracy in percent", () => {
    expect(answerAccuracy(undefined)).toBeNull();
    expect(answerAccuracy({ seen: 0, earned: 0, possible: 0 })).toBeNull();
    expect(answerAccuracy({ seen: 4, earned: 0, possible: 0, accuracySum: 3, accuracyCount: 4 })).toBe(75);
    expect(answerAccuracy({ seen: 2, earned: 3, possible: 4 })).toBe(75);
  });

  test("stats v2 migration drops the status seed", () => {
    expect(normalizeAnswerStats({ seen: 0, earned: 0, possible: 0, status: "learning" })).toEqual({
      seen: 0, earned: 0, possible: 0, status: "learning", correct: 0, mistakes: 0, statsVersion: 2,
    });
    const v2 = { seen: 2, earned: 2, possible: 2, statsVersion: 2 as const, correct: 2, mistakes: 0 };
    expect(normalizeAnswerStats(v2)).toEqual(v2);
  });
});
