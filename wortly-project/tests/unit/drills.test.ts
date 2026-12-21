// The drill registry (lib/drills): every drill honours the same contract, and the registry keeps the
// behaviour the old per-drill if-chains had (eligibility, article rule, plural playback, built-in hint).
import { describe, expect, test } from "vitest";
import { GOETHE_WORDS, type VocabWord } from "@/app/word-data";
import { SEPARABLE_PROMPTS } from "@/app/separable-prompts";
import type { Drill } from "@/app/types";
import { DRILL_LIST, DRILLS, drillContext, drillOf, shownDrill, type DrillAnswers, type DrillContext } from "@/lib/drills";
import { currentQuestion, type QuestionAnswers } from "@/lib/current-question";
import { meaningsOf } from "@/lib/meanings";
import { required } from "@/lib/progress";
import { hasConjugation, hasPlural } from "@/lib/words";

const IDS: Drill[] = ["meaning", "recall", "forms", "conjugation", "past", "separable"];
const blank: DrillAnswers = {
  meaning: "", recall: "", article: "", plural: "", conjugationAnswers: {}, pastAuxiliary: "", pastParticiple: "", pastAnswers: {}, separableVerb: "", separablePrefix: "",
};
const qAnswers = (a: DrillAnswers): QuestionAnswers => a;

function ctxFor(id: Drill, word: VocabWord, locale: "en" | "uk" = "en"): DrillContext {
  const q = currentQuestion({ queue: [word], mode: id, progress: {}, orderSeed: "s", refreshRound: 0, answers: qAnswers(blank), tips: {}, hints: {}, locale });
  return drillContext(q, locale)!;
}

/** A word each drill can ask, and the right answer for it. */
function perfect(id: Drill, ctx: DrillContext): DrillAnswers {
  const w = ctx.question;
  const rows = (list: DrillContext["conjugationRows"]) => Object.fromEntries(list.map(([p, form]) => [p, form]));
  switch (id) {
    case "meaning": return { ...blank, meaning: meaningsOf(w)[0] };
    case "recall": return { ...blank, recall: w.german, article: w.article || "" };
    case "forms": return { ...blank, article: w.article || "", plural: w.plural || "" };
    case "conjugation": return { ...blank, conjugationAnswers: rows(ctx.conjugationRows) };
    case "past":
      return ctx.past?.kind === "perfekt"
        ? { ...blank, pastAuxiliary: ctx.past.auxiliary, pastParticiple: ctx.past.participle }
        : { ...blank, pastAnswers: rows(ctx.pastRows) };
    case "separable": return { ...blank, separableVerb: ctx.separablePrompt!.verb, separablePrefix: ctx.separablePrompt!.prefix };
  }
}

const sample = (id: Drill, extra: (w: VocabWord) => boolean = () => true) =>
  GOETHE_WORDS.filter((w) => DRILLS[id].eligible(w) && extra(w)).slice(0, 25);

describe("registry", () => {
  test("one definition per drill, in the drills menu order", () => {
    expect(DRILL_LIST.map((d) => d.id)).toEqual(IDS);
    for (const id of IDS) expect(DRILLS[id].id).toBe(id);
  });

  test("modes that are not a drill have no definition; the trainer falls back to Noun forms as before", () => {
    for (const m of ["learn", "smart", "refresh", "conjugation_irregular", "toString", "constructor"]) expect(drillOf(m)).toBeUndefined();
    const verb = GOETHE_WORDS.find((w) => w.kind === "verb" && !w.past && !SEPARABLE_PROMPTS[w.german])!;
    expect(shownDrill("past", ctxFor("meaning", verb)).id).toBe("forms");
    expect(shownDrill("separable", ctxFor("meaning", verb)).id).toBe("forms");
    expect(shownDrill("recall", ctxFor("meaning", verb)).id).toBe("recall");
  });

  test("menu names and notes stay the same English strings (UI_UK translates them)", () => {
    expect(DRILL_LIST.map((d) => [d.name, d.note])).toEqual([
      ["Meaning", "German → English"],
      ["Recall", "English → German"],
      ["Noun forms", "Article + plural"],
      ["Conjugation", "Present-tense forms"],
      ["Past tense", "Perfekt + war / hatte"],
      ["Separable verbs", "Complete short sentences"],
    ]);
  });
});

describe("contract: every drill grades, shows chips and rows the same way", () => {
  for (const id of IDS) {
    test(`${id}: right answers score full marks and every part is marked right`, () => {
      const words = sample(id);
      expect(words.length).toBeGreaterThan(0);
      for (const w of words) {
        const ctx = ctxFor(id, w);
        if (!DRILLS[id].canShow(ctx)) continue;
        const a = perfect(id, ctx);
        const g = DRILLS[id].grade(ctx, a)!;
        expect(g.possible, w.id).toBeGreaterThan(0);
        expect(g.earned, w.id).toBe(g.possible);
        expect(DRILLS[id].chips(ctx, a).every((c) => c.ok), w.id).toBe(true);
        expect((DRILLS[id].rows(ctx, a) || []).every((r) => r.ok), w.id).toBe(true);
      }
    });

    test(`${id}: empty answers score zero, show no chips, and every row is wrong`, () => {
      for (const w of sample(id)) {
        const ctx = ctxFor(id, w);
        if (!DRILLS[id].canShow(ctx)) continue;
        const g = DRILLS[id].grade(ctx, blank)!;
        expect(g.earned, w.id).toBe(0);
        expect(DRILLS[id].chips(ctx, blank)).toEqual([]);
        expect((DRILLS[id].rows(ctx, blank) || []).some((r) => r.ok)).toBe(false);
      }
    });
  }
});

describe("same behaviour as the old if-chains", () => {
  test("list eligibility of each drill's own mode", () => {
    const old: Record<Drill, (w: VocabWord) => boolean> = {
      meaning: () => true,
      recall: () => true,
      forms: (w) => required(w).includes("forms"),
      conjugation: hasConjugation,
      past: (w) => Boolean(w.past),
      separable: (w) => w.kind === "verb" && Boolean(SEPARABLE_PROMPTS[w.german]),
    };
    for (const id of IDS) for (const w of GOETHE_WORDS) expect(DRILLS[id].eligible(w), `${id} ${w.id}`).toBe(old[id](w));
  });

  test("article first: Recall of a noun and Noun forms; plural played after Check only in Noun forms; built-in hint only in Recall", () => {
    const noun = GOETHE_WORDS.find((w) => w.kind === "noun" && !!w.article && hasPlural(w))!;
    const verb = GOETHE_WORDS.find((w) => w.kind === "verb")!;
    for (const id of IDS) {
      expect(DRILLS[id].needsArticle(ctxFor(id, noun)), id).toBe(id === "recall" || id === "forms");
      expect(DRILLS[id].needsArticle(ctxFor(id, verb)), id).toBe(id === "forms");
      expect(DRILLS[id].speaksPlural(noun), id).toBe(id === "forms");
      expect(DRILLS[id].builtInHint, id).toBe(id === "recall");
    }
  });

  test("Past: the Perfekt shows chips (haben / sein only once picked), sein and haben show rows", () => {
    const perfekt = GOETHE_WORDS.find((w) => w.past?.kind === "perfekt")!;
    const pret = GOETHE_WORDS.find((w) => w.past?.kind === "preterite")!;
    const c1 = ctxFor("past", perfekt);
    expect(DRILLS.past.chips(c1, { ...blank, pastParticiple: "x" })).toEqual([{ text: "x", ok: false }]);
    expect(DRILLS.past.rows(c1, blank)).toBeNull();
    const c2 = ctxFor("past", pret);
    expect(DRILLS.past.chips(c2, blank)).toEqual([]);
    expect(DRILLS.past.rows(c2, blank)).toHaveLength(6);
    expect(DRILLS.past.grade(c2, blank)).toEqual({ earned: 0, possible: 6 });
  });
});
