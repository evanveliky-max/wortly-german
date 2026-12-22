// Separable verbs: complete a short sentence with the verb and its prefix.
import { Languages } from "lucide-react";
import { SEPARABLE_PROMPTS } from "@/app/separable-prompts";
import { matchesConjugation } from "@/lib/answers";
import { chipList, DRILL_DEFAULTS, type DrillDefinition } from "@/lib/drills/types";

export const separable: DrillDefinition = {
  ...DRILL_DEFAULTS,
  id: "separable",
  name: "Separable verbs",
  note: "Complete short sentences",
  icon: Languages,
  emptyNote: "This mode contains studied separable verbs.",
  eligible: (w) => w.kind === "verb" && Boolean(SEPARABLE_PROMPTS[w.german]),
  canShow: ({ separablePrompt }) => Boolean(separablePrompt),
  grade: ({ separablePrompt: p }, a) =>
    p
      ? {
          earned: (matchesConjugation(a.separableVerb, p.verb) ? 1 : 0) + (matchesConjugation(a.separablePrefix, p.prefix) ? 1 : 0),
          possible: 2,
        }
      : null,
  chips: ({ separablePrompt: p }, a) =>
    p
      ? chipList([
          [a.separableVerb, matchesConjugation(a.separableVerb, p.verb)],
          [a.separablePrefix, matchesConjugation(a.separablePrefix, p.prefix)],
        ])
      : [],
};
