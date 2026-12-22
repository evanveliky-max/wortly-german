// Characterisation tests for lib/meanings.ts.
import { describe, expect, test } from "vitest";
import { GOETHE_WORDS } from "@/app/word-data";
import { meaningAnswer, meaningAnswerText, meaningForLocale } from "@/lib/meanings";
import { UK_MEANINGS } from "@/lib/uk-meanings";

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
