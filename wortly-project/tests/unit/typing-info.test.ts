import { expect, test } from "vitest";
import { matchesGerman, matchesMeaning } from "@/lib/answers";
import { OPTIONAL_EXAMPLES, UMLAUT_EXAMPLES } from "@/lib/typing-info";
import { UI_UK } from "@/lib/i18n";

const accepted = (answer: string, word: string) =>
  matchesGerman(answer, { id: "test", kind: "noun", german: word, meaning: "", topic: "All words" }) || matchesMeaning(answer, word);

test("every example on the Info page is really accepted", () => {
  for (const { word, answer } of [...UMLAUT_EXAMPLES, ...OPTIONAL_EXAMPLES]) expect(accepted(answer, word), word).toBe(true);
  for (const { letter, typed } of UMLAUT_EXAMPLES) expect(accepted(typed, letter), letter).toBe(true);
  expect(accepted("schon", "schön")).toBe(false);
});
test("every rule has a Ukrainian name", () => {
  for (const { rule } of OPTIONAL_EXAMPLES) expect(UI_UK[rule], rule).toBeTruthy();
});
