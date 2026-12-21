// Past tense: Perfekt (haben / sein + participle), or the six preterite forms of sein and haben.
import { Clock3 } from "lucide-react";
import { matchesConjugation } from "@/lib/answers";
import { answerRows, chipList, DRILL_DEFAULTS, type DrillDefinition } from "@/lib/drills/types";

export const past: DrillDefinition = {
  ...DRILL_DEFAULTS,
  id: "past",
  name: "Past tense",
  note: "Perfekt + war / hatte",
  icon: Clock3,
  emptyNote: "This mode contains studied verbs with A1 past forms.",
  eligible: (w) => Boolean(w.past),
  canShow: ({ past }) => Boolean(past),
  grade: ({ past, pastRows }, a) =>
    past?.kind === "perfekt"
      ? {
          earned: (a.pastAuxiliary === past.auxiliary ? 1 : 0) + (matchesConjugation(a.pastParticiple, past.participle) ? 1 : 0),
          possible: 2,
        }
      : past?.kind === "preterite"
        ? { earned: pastRows.filter(([person, expected]) => matchesConjugation(a.pastAnswers[person] || "", expected)).length, possible: 6 }
        : null,
  chips: ({ past }, a) =>
    past?.kind === "perfekt"
      ? chipList([
          ...(a.pastAuxiliary ? [[a.pastAuxiliary, a.pastAuxiliary === past.auxiliary] as [string, boolean]] : []),
          [a.pastParticiple, matchesConjugation(a.pastParticiple, past.participle)],
        ])
      : [],
  rows: ({ past, pastRows }, a) => (past?.kind === "preterite" ? answerRows(pastRows, a.pastAnswers, matchesConjugation) : null),
};
