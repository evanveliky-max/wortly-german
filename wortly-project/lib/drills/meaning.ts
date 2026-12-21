// Meaning: German to English (or Ukrainian).
import { Sparkles } from "lucide-react";
import { matchesMeaning } from "@/lib/answers";
import { meaningAnswer, ukMeaningAnswer } from "@/lib/meanings";
import { chipList, DRILL_DEFAULTS, type DrillContext, type DrillDefinition } from "@/lib/drills/types";

const right = ({ question, locale }: DrillContext, typed: string) =>
  matchesMeaning(typed, meaningAnswer(question), locale === "uk" ? ukMeaningAnswer(question) : "");

export const meaning: DrillDefinition = {
  ...DRILL_DEFAULTS,
  id: "meaning",
  name: "Meaning",
  note: "German → English",
  icon: Sparkles,
  grade: (ctx, a) => ({ earned: right(ctx, a.meaning) ? 1 : 0, possible: 1 }),
  chips: (ctx, a) => chipList([[a.meaning, right(ctx, a.meaning)]]),
};
