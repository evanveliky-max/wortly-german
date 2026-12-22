import { describe, expect, test } from "vitest";
import { clean, matchesConjugation, matchesGerman, matchesMeaning, matchesPlural } from "@/lib/answers";
import type { VocabWord } from "@/app/word-data";

// These tests record the CURRENT behaviour. Lines marked "owner to decide" document behaviour
// that may be unintended; do not change the app to make them different without asking.

const word = (german: string, extra: Partial<VocabWord> = {}): VocabWord => ({
  id: "test",
  kind: "noun",
  german,
  meaning: "",
  topic: "All words",
  ...extra,
});

describe("clean", () => {
  test("trims, lowercases, drops punctuation and spells out umlauts and ß", () => {
    expect(clean("  Straße! ")).toBe("strasse");
    expect(clean("Bücher, (bitte).")).toBe("buecher bitte");
    expect(clean("ÄÖÜ")).toBe("aeoeue");
  });
  test("curly apostrophes and quotes from the iPhone keyboard become straight", () => {
    expect(clean("doctor\u2019s")).toBe("doctor's");
    expect(clean("\u201Chi\u201D")).toBe('"hi"');
  });
});

describe("matchesGerman", () => {
  const kreditkarte = word("Kreditkarte");
  test("exact, any case, surrounding spaces and punctuation", () => {
    expect(matchesGerman("Kreditkarte", kreditkarte)).toBe(true);
    expect(matchesGerman("kreditkarte", kreditkarte)).toBe(true);
    expect(matchesGerman("  KREDITKARTE. ", kreditkarte)).toBe(true);
  });
  test("umlaut and ß can be typed either way", () => {
    const fuss = word("Fuß");
    expect(matchesGerman("Fuß", fuss)).toBe(true);
    expect(matchesGerman("fuss", fuss)).toBe(true);
    expect(matchesGerman("fus", fuss)).toBe(false);
    const tuer = word("Tür");
    expect(matchesGerman("tuer", tuer)).toBe(true);
    expect(matchesGerman("tur", tuer)).toBe(false);
  });
  test("the article is chosen separately, so typing it makes the answer wrong", () => {
    expect(matchesGerman("die Kreditkarte", kreditkarte)).toBe(false);
  });
  test("(sich) verbs accept the answer with or without sich", () => {
    const anmelden = word("(sich) anmelden", { kind: "verb" });
    expect(matchesGerman("anmelden", anmelden)).toBe(true);
    expect(matchesGerman("sich anmelden", anmelden)).toBe(true);
    expect(matchesGerman("abmelden", anmelden)).toBe(false);
  });
  test("owner to decide: a double space inside a phrase is wrong", () => {
    expect(matchesGerman("Guten  Tag", word("Guten Tag", { kind: "phrase" }))).toBe(false);
  });
  test("a different word is wrong", () => {
    expect(matchesGerman("Kreditkarten", kreditkarte)).toBe(false);
  });
});

describe("matchesPlural", () => {
  test("matches the plural in any case", () => {
    const w = word("Kreditkarte", { plural: "Kreditkarten" });
    expect(matchesPlural("Kreditkarten", w)).toBe(true);
    expect(matchesPlural("kreditkarten ", w)).toBe(true);
    expect(matchesPlural("Kreditkarte", w)).toBe(false);
  });
  test("accepts every alternative separated by /", () => {
    const w = word("Komma", { plural: "Kommas / Kommata" });
    expect(matchesPlural("Kommas", w)).toBe(true);
    expect(matchesPlural("Kommata", w)).toBe(true);
  });
  test("owner to decide: typing the article die makes the plural wrong", () => {
    expect(matchesPlural("die Kreditkarten", word("Kreditkarte", { plural: "Kreditkarten" }))).toBe(false);
  });
  test("owner to decide: for a word with no plural, an empty answer matches", () => {
    const w = word("Milch");
    expect(matchesPlural("", w)).toBe(true);
    expect(matchesPlural("Milchen", w)).toBe(false);
  });
});

describe("matchesConjugation", () => {
  test("compares one form, case and umlaut tolerant", () => {
    expect(matchesConjugation("gehe", "gehe")).toBe(true);
    expect(matchesConjugation(" Gehe ", "gehe")).toBe(true);
    expect(matchesConjugation("faehrst", "fährst")).toBe(true);
    expect(matchesConjugation("geht", "gehe")).toBe(false);
  });
});

describe("matchesMeaning", () => {
  test("a curly apostrophe matches a straight one", () => {
    expect(matchesMeaning("doctor\u2019s office", "practice / doctor's office")).toBe(true);
  });
  test("exact meaning, any case, trailing punctuation", () => {
    expect(matchesMeaning("Credit card", "credit card")).toBe(true);
    expect(matchesMeaning("credit card.", "credit card")).toBe(true);
  });
  test("leading 'to' is optional for verbs", () => {
    expect(matchesMeaning("register", "to register")).toBe(true);
    expect(matchesMeaning("to register", "to register")).toBe(true);
  });
  test("every alternative split by comma, semicolon, slash or 'or' is accepted", () => {
    expect(matchesMeaning("depart", "to leave, to depart")).toBe(true);
    expect(matchesMeaning("leave", "to leave; to depart")).toBe(true);
    expect(matchesMeaning("tall", "big or tall")).toBe(true);
    expect(matchesMeaning("small", "big/small")).toBe(true);
  });
  test("text in brackets is optional", () => {
    expect(matchesMeaning("get dressed", "to get dressed (oneself)")).toBe(true);
    expect(matchesMeaning("get dressed oneself", "to get dressed (oneself)")).toBe(true);
    for (const answer of ["partner", "female partner", "(female) partner"])
      expect(matchesMeaning(answer, "(female) partner"), answer).toBe(true);
    expect(matchesMeaning("male partner", "(female) partner")).toBe(false);
    expect(matchesMeaning("to be switched on", "to be (switched) on / to be on")).toBe(true);
    expect(matchesMeaning("зняти одяг", "to take off", "знімати (одяг)|зняти (одяг)")).toBe(true);
  });
  test("British and American equivalents count as the same", () => {
    expect(matchesMeaning("apartment", "flat")).toBe(true);
    expect(matchesMeaning("flat", "apartment")).toBe(true);
  });
  test("Ukrainian meanings separated by | are accepted", () => {
    expect(matchesMeaning("квартира", "flat", "квартира|житло")).toBe(true);
    expect(matchesMeaning("Житло", "flat", "квартира|житло")).toBe(true);
  });
  test("empty or different answers are wrong", () => {
    expect(matchesMeaning("", "flat")).toBe(false);
    expect(matchesMeaning("house", "flat")).toBe(false);
  });
});
