// Noun forms: article and plural.
import { BookOpen } from "lucide-react";
import { matchesPlural } from "@/lib/answers";
import { required } from "@/lib/progress";
import { hasPlural } from "@/lib/words";
import { chipList, DRILL_DEFAULTS, type DrillDefinition } from "@/lib/drills/types";

export const forms: DrillDefinition = {
  ...DRILL_DEFAULTS,
  id: "forms",
  name: "Noun forms",
  note: "Article + plural",
  icon: BookOpen,
  emptyNote: "This mode contains studied nouns with plural information.",
  eligible: (w) => required(w).includes("forms"),
  needsArticle: () => true,
  grade: ({ question }, a) => ({
    earned: (a.article === question.article ? 1 : 0) + (matchesPlural(a.plural, question) ? 1 : 0),
    possible: 2,
  }),
  chips: ({ question }, a) => chipList([[a.plural, matchesPlural(a.plural, question)]]),
  speaksPlural: hasPlural,
};
