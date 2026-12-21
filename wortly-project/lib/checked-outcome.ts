// After Check: what the result card shows. The user's answer part by part (right or wrong), the rows of
// Conjugation and Past (sein / haben), the picked article, and whether "Move to known" is offered.
// Pure; the per-drill parts come from the drill registry (lib/drills).
import type { Article } from "@/app/word-data";
import type { ProgressMap } from "@/app/types";
import { drillContext, drillOf, type AnswerChip, type AnswerRow, type DrillAnswers } from "@/lib/drills";
import { required } from "@/lib/progress";
import type { CurrentQuestion } from "@/lib/current-question";
import type { GradeResult } from "@/hooks/use-grading";

export type CheckedOutcome = {
  checked: boolean;
  result: GradeResult | null;
  checkedAnswers: AnswerChip[];
  checkedRows: AnswerRow[] | null;
  checkedArticle: "" | Article | null;
  canMarkQuestionKnown: boolean;
};

export function checkedOutcome({ checked, result, q, answers, progress, locale }: {
  checked: boolean; result: GradeResult | null; q: CurrentQuestion; answers: DrillAnswers; progress: ProgressMap; locale: "en" | "uk";
}): CheckedOutcome {
  const { question, resolved, questionStatus } = q;
  const def = drillOf(resolved);
  const ctx = checked ? drillContext(q, locale) : null;
  // After Check: what the user typed, part by part, each marked right or wrong (shown in the result card in
  // green or red). The article is shown separately with the article boxes.
  const checkedAnswers: AnswerChip[] = ctx && def ? def.chips(ctx, answers) : [];
  // Conjugation and Past of sein / haben: one row per person (correct form, then a tick or the user's wrong answer).
  const checkedRows: AnswerRow[] | null = ctx && def ? def.rows(ctx, answers) : null;
  // The picked article is shown as a tag with a tick or a cross for drills that asked for it.
  const checkedArticle = ctx && def && question?.article && def.needsArticle(ctx)
    ? (answers.article || "")
    : null;
  const canMarkQuestionKnown = Boolean(
    question &&
      result &&
      result.earned === result.possible &&
      questionStatus !== "known" &&
      required(question).every(
        (drill) => drill === resolved || progress[question.id]?.passed?.[drill],
      ),
  );
  return { checked, result, checkedAnswers, checkedRows, checkedArticle, canMarkQuestionKnown };
}
