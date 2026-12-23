import { describe, expect, test } from "vitest";
import { clean, matchesConjugation, matchesGerman, matchesMeaning, matchesPlural } from "@/lib/answers";
import { GOETHE_WORDS, type VocabWord } from "@/app/word-data";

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

describe("special characters are never needed", () => {
  test("accents are optional, umlauts are not", () => {
    const cafe = word("Café", { plural: "Cafés" });
    for (const answer of ["cafe", "Cafe", "café", "Cafe\u0301"])
      expect(matchesGerman(answer, cafe), answer).toBe(true);
    expect(matchesPlural("Cafes", cafe)).toBe(true);
    expect(matchesMeaning("café", "cafe")).toBe(true);
    expect(matchesGerman("schon", word("schön"))).toBe(false);
    expect(matchesGerman("scho\u0308n", word("schön"))).toBe(true);
  });
  test("Cyrillic й and ї stay letters of their own", () => {
    expect(clean("її чай")).toBe("її чай");
    expect(matchesMeaning("чаи", "tea", "чай")).toBe(false);
  });
  test("hyphens: none, a space or any dash", () => {
    for (const answer of ["E-Mail", "email", "e mail", "E\u2013Mail"])
      expect(matchesGerman(answer, word("E-Mail")), answer).toBe(true);
    expect(matchesPlural("s bahnen", word("S-Bahn", { plural: "S-Bahnen" }))).toBe(true);
    expect(matchesGerman("all", word("all-"))).toBe(true);
    expect(matchesMeaning("self employed", "independent / self-employed")).toBe(true);
    expect(matchesMeaning("ball point pen", "ball-point pen")).toBe(true);
  });
  test("apostrophes", () => {
    expect(matchesMeaning("oclock", "clock / watch / o'clock")).toBe(true);
    expect(matchesMeaning("сімя", "family", "сім'я")).toBe(true);
    expect(matchesMeaning("youre welcome", "please / you're welcome")).toBe(true);
  });
  test("brackets and slashes in the German word", () => {
    expect(matchesGerman("Eltern", word("Eltern (pl.)"))).toBe(true);
    for (const answer of ["gern", "gerne", "gern(e)"])
      expect(matchesGerman(answer, word("gern(e)")), answer).toBe(true);
    for (const answer of ["circa", "ca", "ca.", "circa/ca."])
      expect(matchesGerman(answer, word("circa/ca.")), answer).toBe(true);
    for (const answer of ["zum Beispiel", "z. B.", "z.B.", "zb"])
      expect(matchesGerman(answer, word("zum Beispiel/z. B.")), answer).toBe(true);
    expect(matchesGerman("ihm ihr", word("ihm/ihr"))).toBe(true);
    expect(matchesGerman("ihm", word("ihm/ihr"))).toBe(false);
    expect(matchesGerman("der", word("der/die Bekannte"))).toBe(false);
  });
  test("every built-in word can be typed without é, hyphens, brackets or apostrophes", () => {
    for (const w of GOETHE_WORDS) {
      const plain = (text: string) =>
        text.replace(/\([^)]*\)/g, "").replace(/é/g, "e").replace(/['’-]/g, "").trim();
      expect(matchesGerman(plain(w.german), w), w.german).toBe(true);
      if (w.plural && w.plural !== "—") expect(matchesPlural(plain(w.plural), w), w.plural).toBe(true);
    }
  });
  test("punctuation alone is not an answer", () => {
    for (const answer of ["-", "'", "/", "…"]) {
      expect(matchesGerman(answer, word("E-Mail")), answer).toBe(false);
      expect(matchesMeaning(answer, "flat"), answer).toBe(false);
    }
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
