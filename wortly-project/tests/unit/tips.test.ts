// Characterisation tests for lib/tips.ts.
import { describe, expect, test } from "vitest";
import { GOETHE_WORDS } from "@/app/word-data";
import { WORD_TIPS } from "@/app/word-tips";
import { clean } from "@/lib/answers";
import { localizeNode } from "@/lib/localize";
import { articleTip, builtInTip, memoryTip } from "@/lib/tips";

const word = (german: string) => GOETHE_WORDS.find((w) => w.german === german)!;

describe("memory tips", () => {
  test("compound nouns take the article of the last noun", () => {
    expect(articleTip(word("Bahnhof"))).toBe("Article tip: Compound rule: der Hof → der Bahnhof.");
  });
  test("a das noun that is also a verb gets the infinitive tip, any other das noun does not", () => {
    const verbs = GOETHE_WORDS.filter((w) => w.kind === "verb" || w.kind === "modal verb").map((w) => clean(w.german.replace(/^\(sich\)\s*/, "")));
    const das = GOETHE_WORDS.filter((w) => w.kind === "noun" && w.article === "das");
    const withTip = das.filter((w) => articleTip(w).includes("infinitive used as a noun")).map((w) => w.german);
    expect(withTip.length).toBeGreaterThan(0);
    expect(withTip.every((german) => verbs.includes(clean(german)))).toBe(true);
    expect(das.filter((w) => !articleTip(w) && verbs.includes(clean(w.german)))).toEqual([]);
  });
  test("separable verbs name their prefix", () => {
    expect(builtInTip(word("anrufen"))).toContain("Separable verb: an- moves to the end of a main clause.");
  });
  test("tips are joined with ' · '", () => {
    expect(builtInTip(word("abholen"))).toBe(
      "Verb family: holen → abholen. · Separable verb: ab- moves to the end of a main clause.",
    );
  });
  test("non-nouns have no article tip", () => {
    expect(articleTip(word("anrufen"))).toBe("");
  });
  test("a personal tip replaces the built-in one", () => {
    const w = word("anrufen");
    expect(memoryTip(w, { [w.id]: " mine " })).toBe("mine");
    expect(memoryTip(w, { [w.id]: "  " })).toBe(builtInTip(w));
  });
  test("every built-in word has a tip", () => {
    expect(GOETHE_WORDS.filter((w) => !builtInTip(w)).map((w) => w.id)).toEqual([]);
  });
  test("words written with a bracket find their tip", () => {
    expect(builtInTip(word("Eltern (pl.)"))).toContain("one parent is ein Elternteil");
    expect(builtInTip(word("gern(e)"))).toContain("gern follows the verb");
  });
  test("jung, Junge and Jugendliche point to each other", () => {
    for (const german of ["jung", "Junge", "Jugendliche"])
      expect(builtInTip(word(german))).toContain("jung (young) → der Junge (boy) → der Jugendliche (teenager)");
  });
  test("Apartment and Wohnung explain the difference", () => {
    expect(builtInTip(word("Apartment"))).toContain("die Wohnung is the usual word");
    expect(builtInTip(word("Wohnung"))).toContain("das Apartment is often a small one");
  });
  test("a compound explains its article once", () => {
    expect(builtInTip(word("Briefmarke"))).toBe("Compound: der Brief + die Marke → die Briefmarke.");
  });
  test("every tip is Ukrainian in the Ukrainian interface", () => {
    const english: string[] = [];
    for (const w of GOETHE_WORDS)
      for (const part of (localizeNode(builtInTip(w), "uk") as string).split(" · "))
        if (/\b(the|tip|rule|family|verb|noun|usually|means|with|word|takes?)\b/i.test(part)) english.push(`${w.id}: ${part}`);
    expect(english).toEqual([]);
  });
});

describe("tips by word (WORD_TIPS)", () => {
  const ids = new Set(GOETHE_WORDS.map((w) => w.id));
  test("each belongs to a word, has Ukrainian text and no tip separator", () => {
    for (const [id, [en, uk]] of Object.entries(WORD_TIPS)) {
      expect(ids.has(id), id).toBe(true);
      expect(en, id).not.toMatch(/ · |[\u0400-\u04FF]/);
      expect(uk, id).toMatch(/[\u0400-\u04FF]/);
      expect(uk, id).not.toContain(" · ");
    }
  });
});
