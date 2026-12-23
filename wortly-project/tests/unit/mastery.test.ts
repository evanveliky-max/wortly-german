import { describe, expect, test } from "vitest";
import { GOETHE_WORDS } from "@/app/word-data";
import type { ProgressItem, Status } from "@/app/types";
import { availableDrills, backToPractice, clampKnownAfter, clampPracticeAfter, countAnswer, countKnownMistake, countsAfterMove, drillCounts, movedTo, readyForKnown } from "@/lib/mastery";
import { restoreProgress } from "@/lib/storage";
import { STORAGE_KEYS } from "@/lib/storage-keys";
import { installMemoryStorage } from "./memory-storage";

const word = (id: string) => GOETHE_WORDS.find((w) => w.id === id)!;
const noun = word("goethe-noun-wohnung");
const verb = word("goethe-verb-anfangen");
const item = (status: Status, extra: Partial<ProgressItem> = {}): ProgressItem => ({ seen: 1, earned: 1, possible: 1, status, ...extra });

describe("ready for Known", () => {
  test("available drills are every drill that can ask the word", () => {
    expect(availableDrills(noun)).toEqual(["meaning", "recall", "forms"]);
    expect(availableDrills(verb)).toEqual(["meaning", "recall", "conjugation", "past", "separable"]);
    expect(availableDrills(word("goethe-other-gestern"))).toEqual(["meaning", "recall"]);
  });
  test("every drill needs the full count", () => {
    const at = (forms: number, status: Status = "learning") =>
      readyForKnown([noun], { [noun.id]: item(status, { drillCorrect: { meaning: 5, recall: 6, forms } }) }, 5).length;
    expect([at(4), at(5), at(5, "needs"), at(5, "known"), at(5, "new")]).toEqual([0, 1, 1, 0, 0]);
    expect(readyForKnown([noun], {}, 1)).toEqual([]);
  });
  test("counting: right answers add one, wrong ones keep the count", () => {
    const old = item("learning", { drillCorrect: { meaning: 2 } });
    expect(countAnswer(old, "meaning", true)).toEqual({ meaning: 3 });
    expect(countAnswer(old, "recall", true)).toEqual({ meaning: 2, recall: 1 });
    expect(countAnswer(old, "meaning", false)).toEqual({ meaning: 2 });
  });
  test("older progress starts with 1 for each drill last answered right, and keeps all of them", () => {
    const old = item("learning", { passed: { meaning: true, recall: false, forms: true } });
    expect(drillCounts(old)).toEqual({ meaning: 1, forms: 1 });
    expect(countAnswer(old, "recall", true)).toEqual({ meaning: 1, forms: 1, recall: 1 });
  });
  test("a move away starts the count again; Known or the same status keeps it", () => {
    const known = item("known", { drillCorrect: { meaning: 5 }, passed: { meaning: true } });
    expect(countsAfterMove(known, "learning")).toEqual({});
    expect(countsAfterMove(known, "known")).toEqual({ meaning: 5 });
    expect(drillCounts({ ...known, drillCorrect: {} })).toEqual({});
  });
  test("the setting is a whole number from 1 to 20, 5 by default", () => {
    expect([null, "", "abc", "0", "7", "2.6", "99", 3].map(clampKnownAfter)).toEqual([5, 5, 5, 1, 7, 3, 20, 3]);
  });
  test("the counts survive a load", () => {
    installMemoryStorage({ [STORAGE_KEYS.progress]: JSON.stringify({ [noun.id]: item("learning", { drillCorrect: { meaning: 3 } }) }) });
    expect(restoreProgress()[noun.id].drillCorrect).toEqual({ meaning: 3 });
  });
});

describe("back to practice", () => {
  test("only Known words with enough mistakes", () => {
    const at = (knownMistakes: number | undefined, status: Status = "known") =>
      backToPractice([noun], { [noun.id]: item(status, { knownMistakes }) }, 5).length;
    expect([at(4), at(5), at(6), at(undefined), at(5, "learning"), at(5, "needs")]).toEqual([0, 1, 1, 0, 0, 0]);
    expect(backToPractice([noun], {}, 1)).toEqual([]);
  });
  test("counting: only wrong answers of a Known word, older mistakes do not count", () => {
    const old = item("known", { mistakes: 9 });
    expect(countKnownMistake(old, "known", false)).toBe(1);
    expect(countKnownMistake({ ...old, knownMistakes: 3 }, "known", false)).toBe(4);
    expect(countKnownMistake({ ...old, knownMistakes: 3 }, "known", true)).toBe(3);
    expect(countKnownMistake(old, "learning", false)).toBe(0);
  });
  test("a move by hand starts the count again and keeps the statistics", () => {
    const old = item("known", { knownMistakes: 5, mistakes: 7, drillCorrect: { meaning: 5 } });
    expect(movedTo(old, "needs")).toMatchObject({ status: "needs", known: false, knownMistakes: 0, mistakes: 7, drillCorrect: {} });
    expect(movedTo(item("needs", { drillCorrect: { meaning: 5 } }), "known")).toMatchObject({ status: "known", known: true, knownMistakes: 0, drillCorrect: { meaning: 5 } });
    expect(movedTo(undefined, "known")).toMatchObject({ status: "known", seen: 0 });
  });
  test("the setting is a whole number from 1 to 20, 5 by default", () => {
    expect([null, "abc", "0", "7", "99"].map((v) => clampPracticeAfter(v))).toEqual([5, 5, 1, 7, 20]);
  });
});
