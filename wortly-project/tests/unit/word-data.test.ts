import { describe, expect, test } from "vitest";
import { GOETHE_WORDS, CONJUGATION_PERSONS, DEFAULT_HINTS } from "@/app/word-data";
import { IRREGULAR_PRESENT } from "@/app/verb-forms";

const words = GOETHE_WORDS;
const isVerb = (kind: string) => kind === "verb" || kind === "modal verb";

describe("word list", () => {
  test("has the known size (update on purpose when words are added)", () => {
    expect(words.length).toBe(696);
  });
  test("ids are unique and look like goethe-<kind>-<slug>", () => {
    const ids = words.map((w) => w.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^goethe-[\p{L}0-9-]+$/u);
  });
  test("every word has German text, an English meaning and a topic", () => {
    for (const w of words) {
      expect(w.german.trim(), w.id).not.toBe("");
      expect(w.meaning.trim(), w.id).not.toBe("");
      expect(w.topic.trim(), w.id).not.toBe("");
    }
  });
  test("every noun has der/die/das and a plural; nothing else has an article", () => {
    for (const w of words) {
      if (w.kind === "noun") {
        expect(["der", "die", "das"], w.id).toContain(w.article);
        expect(w.plural, w.id).toBeTruthy();
      } else {
        expect(w.article, w.id).toBeUndefined();
      }
    }
  });
});

describe("verbs", () => {
  test("every irregular present entry has six non-empty persons", () => {
    for (const [verb, forms] of Object.entries(IRREGULAR_PRESENT)) {
      expect(forms.length, verb).toBe(6);
      for (const f of forms) expect(f.trim(), verb).not.toBe("");
    }
  });
  test("every word with a conjugation has all six persons filled", () => {
    const withConj = words.filter((w) => w.conjugation);
    expect(withConj.length).toBeGreaterThan(0);
    for (const w of withConj) {
      for (const p of CONJUGATION_PERSONS) expect(w.conjugation![p]?.trim(), `${w.id} ${p}`).toBeTruthy();
    }
  });
  test("irregular verbs from verb-forms.ts end up with a conjugation in the word list", () => {
    const byGerman = new Map(words.map((w) => [w.german, w]));
    for (const verb of Object.keys(IRREGULAR_PRESENT)) {
      const w = byGerman.get(verb);
      if (!w) continue; // unused spare entries are checked below
      expect(w.irregularPresent, verb).toBe(true);
      expect(w.conjugation, verb).toBeTruthy();
    }
  });
  test("known spare irregular entries (no word with that exact text)", () => {
    const german = new Set(words.map((w) => w.german));
    const spare = Object.keys(IRREGULAR_PRESENT).filter((k) => !german.has(k));
    // "treffen" is unused because the word is stored as "(sich) treffen". Harmless.
    expect(spare).toEqual(["treffen"]);
  });
  test("every real verb has a past form", () => {
    // Words of kind "verb"/"modal verb" without a past form are not real verbs
    // (for example "an sein", "hinten", "zusammen"); this list records that.
    const withoutPast = words.filter((w) => isVerb(w.kind) && !w.past).map((w) => w.german).sort();
    expect(withoutPast).toEqual([
      "an sein", "auf sein", "aus sein", "dürfen", "geboren", "geschlossen", "gestorben",
      "hinten", "können", "lieber", "möchten", "mögen", "müssen", "sollen", "verboten",
      "weg sein", "weh tun", "wollen", "zu sein", "zufrieden", "zusammen",
    ].sort());
  });
});

describe("built-in hints (DEFAULT_HINTS)", () => {
  const byId = new Map(words.map((w) => [w.id, w]));
  test("every hint belongs to a word and has English and Ukrainian text", () => {
    for (const [id, hint] of Object.entries(DEFAULT_HINTS)) {
      expect(byId.has(id), id).toBe(true);
      expect(hint.en.trim(), id).not.toBe("");
      expect(hint.uk, id).toMatch(/[\u0400-\u04FF]/);
    }
  });
  test("no hint gives away the German answer", () => {
    for (const [id, hint] of Object.entries(DEFAULT_HINTS)) {
      const german = byId.get(id)!.german.replace(/\(.*?\)/g, "").trim().toLowerCase();
      for (const text of [hint.en, hint.uk]) {
        const words = text.toLowerCase().split(/[^\p{L}]+/u);
        expect(words, `${id}: ${text}`).not.toContain(german);
      }
    }
  });
  test("words with exactly the same English meaning all have a hint", () => {
    const byMeaning = new Map<string, string[]>();
    for (const w of words) byMeaning.set(w.meaning, [...(byMeaning.get(w.meaning) ?? []), w.id]);
    for (const ids of byMeaning.values())
      if (ids.length > 1) for (const id of ids) expect(DEFAULT_HINTS[id], id).toBeTruthy();
  });
});
