// The drill registry. To add a drill: a definition file here, one line in DRILL_LIST (menu order),
// its question component in components/drills (QUESTION_COMPONENTS), and the Drill type.
import type { Drill, Mode } from "@/app/types";
import type { DrillContext, DrillDefinition } from "@/lib/drills/types";
import { meaning } from "@/lib/drills/meaning";
import { recall } from "@/lib/drills/recall";
import { forms } from "@/lib/drills/forms";
import { conjugation } from "@/lib/drills/conjugation";
import { past } from "@/lib/drills/past";
import { separable } from "@/lib/drills/separable";

export type { DrillContext, DrillDefinition, DrillAnswers, Grade, AnswerChip, AnswerRow } from "@/lib/drills/types";

/** Drills in menu order. */
export const DRILL_LIST: readonly DrillDefinition[] = [meaning, recall, forms, conjugation, past, separable];

export const DRILLS = Object.fromEntries(DRILL_LIST.map((d) => [d.id, d])) as Record<Drill, DrillDefinition>;

/** The drill a resolved mode stands for, or undefined for Sort new words, Smart mix and Refresh. */
export function drillOf(mode: Mode | string): DrillDefinition | undefined {
  return Object.prototype.hasOwnProperty.call(DRILLS, mode) ? DRILLS[mode as Drill] : undefined;
}

/** The drill the trainer draws: the resolved one if it can show this word, otherwise Noun forms (as before). */
export function shownDrill(mode: Mode, ctx: DrillContext): DrillDefinition {
  const d = drillOf(mode);
  return d && d.canShow(ctx) ? d : DRILLS.forms;
}

/** The drill context for a question (null when there is no question). */
export function drillContext(
  q: Omit<DrillContext, "question" | "locale"> & { question: DrillContext["question"] | undefined },
  locale: "en" | "uk",
): DrillContext | null {
  if (!q.question) return null;
  const { question, isNoun, conjugationRows, past, pastRows, separablePrompt } = q;
  return { question, isNoun, conjugationRows, past, pastRows, separablePrompt, locale };
}
