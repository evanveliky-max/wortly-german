// Characterisation tests for lib/meanings.ts.
import { describe, expect, test } from "vitest";
import { GOETHE_WORDS } from "@/app/word-data";
import { meaningAnswer, meaningAnswerText, meaningForLocale } from "@/lib/meanings";
import { UK_MEANINGS } from "@/lib/uk-meanings";
import { MEANING_FIXES } from "@/app/words/meaning-fixes";
import { matchesMeaning } from "@/lib/answers";
import { ukMeaningAnswer } from "@/lib/meanings";

describe("meanings", () => {
  test("words with the same German text accept each other's meaning (die Bank)", () => {
    const banks = GOETHE_WORDS.filter((w) => w.german === "Bank");
    expect(banks.length).toBe(2);
    expect(meaningAnswer(banks[0]).split(" / ").sort()).toEqual(banks.map((w) => w.meaning).sort());
    expect(meaningAnswer(banks[0]).startsWith(banks[0].meaning)).toBe(true);
  });
  test("Ukrainian shows only the first of several accepted answers", () => {
    expect(UK_MEANINGS["credit card"]).toContain("|");
    expect(meaningForLocale("credit card", "uk")).toBe("кредитна картка");
    expect(meaningForLocale("credit card", "en")).toBe("credit card");
  });
  test("English answer text is the meanings joined", () => {
    const w = GOETHE_WORDS.find((x) => x.german === "anrufen")!;
    expect(meaningAnswerText(w, "en")).toBe(w.meaning);
  });
});

describe("reviewed meanings (MEANING_FIXES)", () => {
  const byId = new Map(GOETHE_WORDS.map((w) => [w.id, w]));
  const right = (id: string, answer: string) => {
    const w = byId.get(id)!;
    return matchesMeaning(answer, meaningAnswer(w), ukMeaningAnswer(w));
  };
  test("each belongs to a word", () => {
    for (const id of Object.keys(MEANING_FIXES)) expect(byId.has(id), id).toBe(true);
  });
  test("the same English text always has the same Ukrainian text", () => {
    const seen = new Map<string, string>();
    for (const [id, [en, uk]] of Object.entries(MEANING_FIXES)) {
      expect(seen.get(en) ?? uk, `${id}: ${en}`).toBe(uk);
      seen.set(en, uk);
    }
    // A word that is not in the table must not pick up a translation meant for another word.
    const others = GOETHE_WORDS.filter((w) => !MEANING_FIXES[w.id] && seen.has(w.meaning)).map((w) => w.id);
    expect(others).toEqual([]);
  });
  test("every word has a Ukrainian meaning", () => {
    for (const w of GOETHE_WORDS) expect(meaningForLocale(w.meaning, "uk"), w.id).toMatch(/[\u0400-\u04FF]/);
  });
  test("every alternative shown is accepted as an answer", () => {
    for (const w of GOETHE_WORDS) {
      expect(w.meaning, w.id).not.toMatch(/[[\]]/);
      for (const part of w.meaning.split(" / ")) expect(right(w.id, part), `${w.id}: ${part}`).toBe(true);
      expect(right(w.id, meaningForLocale(w.meaning, "uk").split(";")[0]), w.id).toBe(true);
      for (const part of ukMeaningAnswer(w).split(/[|;]/).filter((x) => x.trim())) expect(right(w.id, part), `${w.id}: ${part}`).toBe(true);
    }
  });
  test("answers that used to be wrong or missing", () => {
    const uk = (id: string) => meaningForLocale(byId.get(id)!.meaning, "uk");
    expect(uk("goethe-verb-aussehen")).toBe("виглядати");
    expect(right("goethe-verb-gehen", "йти")).toBe(true);
    expect(right("goethe-other-groß", "big")).toBe(true);
    expect(right("goethe-verb-stehen", "to stand")).toBe(true);
    expect(right("goethe-pronoun-euer", "your")).toBe(true);
    expect(right("goethe-other-vielleicht", "maybe")).toBe(true);
    expect(right("goethe-verb-bitten", "питати")).toBe(false);
    expect(right("goethe-noun-datum", "побачення")).toBe(false);
  });
});
