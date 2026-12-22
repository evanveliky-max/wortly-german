// Characterisation tests for lib/tips.ts.
import { describe, expect, test } from "vitest";
import { GOETHE_WORDS } from "@/app/word-data";
import { articleTip, builtInTip, memoryTip } from "@/lib/tips";

const word = (german: string) => GOETHE_WORDS.find((w) => w.german === german)!;

describe("memory tips", () => {
  test("compound nouns take the article of the last noun", () => {
    expect(articleTip(word("Bahnhof"))).toBe("Article tip: Compound rule: der Hof → der Bahnhof.");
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
});
