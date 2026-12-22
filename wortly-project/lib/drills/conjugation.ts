// Conjugation: present-tense forms, one row per person (also "irregular verbs only").
import { Languages } from "lucide-react";
import { matchesConjugation } from "@/lib/answers";
import { hasConjugation } from "@/lib/words";
import { answerRows, DRILL_DEFAULTS, type DrillDefinition } from "@/lib/drills/types";

export const conjugation: DrillDefinition = {
  ...DRILL_DEFAULTS,
  id: "conjugation",
  name: "Conjugation",
  note: "Present-tense forms",
  icon: Languages,
  emptyNote: "This mode contains studied verbs with present-tense forms.",
  eligible: hasConjugation,
  grade: ({ conjugationRows }, a) => ({
    earned: conjugationRows.filter(([person, expected]) => matchesConjugation(a.conjugationAnswers[person] || "", expected)).length,
    possible: conjugationRows.length,
  }),
  rows: ({ conjugationRows }, a) => answerRows(conjugationRows, a.conjugationAnswers, matchesConjugation),
};
