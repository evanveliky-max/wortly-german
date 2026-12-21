// Recall: English to German, nouns with their article.
import { BookOpen } from "lucide-react";
import { matchesGerman } from "@/lib/answers";
import { chipList, DRILL_DEFAULTS, type DrillDefinition } from "@/lib/drills/types";

export const recall: DrillDefinition = {
  ...DRILL_DEFAULTS,
  id: "recall",
  name: "Recall",
  note: "English → German",
  icon: BookOpen,
  needsArticle: ({ isNoun }) => isNoun,
  grade: ({ question, isNoun }, a) => ({
    earned: (matchesGerman(a.recall, question) ? 1 : 0) + (isNoun && a.article === question.article ? 1 : 0),
    possible: isNoun ? 2 : 1,
  }),
  chips: ({ question }, a) => chipList([[a.recall, matchesGerman(a.recall, question)]]),
  builtInHint: true,
};
