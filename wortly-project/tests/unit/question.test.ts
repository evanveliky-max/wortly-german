// Characterisation tests for lib/current-question.ts and lib/checked-outcome.ts.
import { describe, expect, test } from "vitest";
import { GOETHE_WORDS } from "@/app/word-data";
import type { ProgressMap } from "@/app/types";
import { currentQuestion, type QuestionAnswers } from "@/lib/current-question";
import { checkedOutcome } from "@/lib/checked-outcome";
import { required } from "@/lib/progress";

const noun = GOETHE_WORDS.find((w) => w.kind === "noun" && w.article && w.plural && w.plural !== "—")!;
const verb = GOETHE_WORDS.find((w) => !!w.conjugation)!;
const empty: QuestionAnswers = { conjugationAnswers: {}, pastAuxiliary: "", pastParticiple: "", pastAnswers: {}, separableVerb: "", separablePrefix: "" };
const base = { mode: "meaning" as const, progress: {} as ProgressMap, orderSeed: "seed", refreshRound: 0, answers: empty, tips: {}, hints: {}, locale: "en" as const };
const blankForm = {
  meaning: "", recall: "", article: "" as const, plural: "", ...empty,
  setMeaning: () => {}, setRecall: () => {}, setArticle: () => {}, shakeId: 0, setShakeId: () => {}, shaking: false, setShaking: () => {},
  setPlural: () => {}, setConjugationAnswers: () => {}, setPastAuxiliary: () => {}, setPastParticiple: () => {}, setPastAnswers: () => {},
  setSeparableVerb: () => {}, setSeparablePrefix: () => {}, clearAnswers: () => {},
};

describe("currentQuestion", () => {
  test("the first word of the queue, the next two wait underneath", () => {
    const queue = GOETHE_WORDS.slice(0, 3);
    const q = currentQuestion({ ...base, queue });
    expect(q.question).toBe(queue[0]);
    expect(q.nextQuestion).toBe(queue[1]);
    expect(q.afterNextQuestion).toBe(queue[2]);
    expect(q.resolved).toBe("meaning");
    expect(q.questionStatus).toBe("new");
  });

  test("Smart mix and Refresh known pick one of the word's drills; irregular verbs use Conjugation", () => {
    for (const mode of ["smart", "refresh"] as const)
      expect(required(noun)).toContain(currentQuestion({ ...base, mode, queue: [noun] }).resolved);
    expect(currentQuestion({ ...base, mode: "conjugation_irregular", queue: [verb] }).resolved).toBe("conjugation");
  });

  // Owner, 2026-12-23: this must never change (AGENTS.md, Decisions). The old rule asked only the drills not passed
  // yet, so a word with one of them left got that same exercise after every reset.
  test("Smart mix: every restart gives a word another exercise, whatever was right or wrong before", () => {
    const repeated: string[] = [];
    // every 20th word (all kinds, about 35) with every pattern of right and wrong answers
    for (const word of GOETHE_WORDS.filter((_, i) => i % 20 === 0))
      for (let results = 0; results < 64; results++) {
        let passed: Record<string, boolean> = {};
        let previous = "";
        const asked = new Set<string>();
        for (let run = 0; run < 6; run++) {
          const progress: ProgressMap = { [word.id]: { seen: run, earned: 0, possible: run, status: "learning", passed } };
          const drill = currentQuestion({ ...base, mode: "smart", queue: [word], progress, orderSeed: `x~${run}` }).resolved;
          if (drill === previous) repeated.push(`${word.id}: ${drill}`);
          previous = drill;
          if (run < required(word).length) asked.add(drill);
          passed = { ...passed, [drill]: Boolean(results & (1 << run)) };
        }
        // and each exercise has its turn before one comes back
        if (asked.size !== required(word).length) repeated.push(`${word.id}: not all asked`);
      }
    expect(repeated.length, repeated.slice(0, 3).join(", ")).toBe(0);
  }, 20_000); // about 3 s on the GitHub runner, once over the default 5 s

  test("Conjugation rows, and Check is ready only when every row is filled", () => {
    const q = currentQuestion({ ...base, mode: "conjugation", queue: [verb] });
    expect(q.conjugationRows.map(([person]) => person)).toEqual(["ich", "du", "er/sie/es", "wir", "ihr", "sie/Sie"]);
    expect(q.conjugationReady).toBe(false);
    const all = Object.fromEntries(q.conjugationRows.map(([person, form]) => [person, form]));
    expect(currentQuestion({ ...base, mode: "conjugation", queue: [verb], answers: { ...empty, conjugationAnswers: all } }).conjugationReady).toBe(true);
  });

  test("an empty queue has no question", () => {
    const q = currentQuestion({ ...base, queue: [] });
    expect(q.question).toBeUndefined();
    expect(q.resolved).toBe("meaning");
  });
});

describe("checkedOutcome", () => {
  test("before Check there is nothing to show", () => {
    const q = currentQuestion({ ...base, queue: [noun] });
    expect(checkedOutcome({ checked: false, result: null, q, answers: blankForm, progress: {}, locale: "en" })).toMatchObject({ checkedAnswers: [], checkedRows: null, checkedArticle: null, canMarkQuestionKnown: false });
  });

  test("Noun forms: the plural marked right or wrong, and the picked article", () => {
    const q = currentQuestion({ ...base, mode: "forms", queue: [noun] });
    const right = checkedOutcome({ checked: true, result: { earned: 2, possible: 2 }, q, answers: { ...blankForm, article: noun.article!, plural: noun.plural! }, progress: {}, locale: "en" });
    expect(right.checkedAnswers).toEqual([{ text: noun.plural, ok: true }]);
    expect(right.checkedArticle).toBe(noun.article);
    const wrong = checkedOutcome({ checked: true, result: { earned: 0, possible: 2 }, q, answers: { ...blankForm, plural: "xyz" }, progress: {}, locale: "en" });
    expect(wrong.checkedAnswers).toEqual([{ text: "xyz", ok: false }]);
    expect(wrong.checkedArticle).toBe("");
  });

  test("Conjugation: one row per person with the expected form", () => {
    const q = currentQuestion({ ...base, mode: "conjugation", queue: [verb] });
    const out = checkedOutcome({ checked: true, result: { earned: 1, possible: 6 }, q, answers: { ...blankForm, conjugationAnswers: { ich: verb.conjugation!.ich } }, progress: {}, locale: "en" });
    expect(out.checkedRows).toHaveLength(6);
    expect(out.checkedRows![0]).toMatchObject({ person: "ich", ok: true });
    expect(out.checkedRows![1]).toMatchObject({ person: "du", answer: "", ok: false });
  });

  test("Move to known is offered after a perfect answer when the word's other drills are passed", () => {
    const q = currentQuestion({ ...base, mode: "meaning", queue: [noun] });
    const others = Object.fromEntries(required(noun).filter((d) => d !== "meaning").map((d) => [d, true]));
    const progress: ProgressMap = { [noun.id]: { seen: 3, earned: 3, possible: 3, status: "learning", passed: others } };
    const perfect = { earned: 1, possible: 1 };
    expect(checkedOutcome({ checked: true, result: perfect, q: { ...q, questionStatus: "learning" }, answers: blankForm, progress, locale: "en" }).canMarkQuestionKnown).toBe(true);
    expect(checkedOutcome({ checked: true, result: perfect, q: { ...q, questionStatus: "learning" }, answers: blankForm, progress: {}, locale: "en" }).canMarkQuestionKnown).toBe(false);
  });
});
