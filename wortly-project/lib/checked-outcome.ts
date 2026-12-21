// After Check: what the result card shows. The user's answer part by part (right or wrong), the rows of
// Conjugation and Past (sein / haben), the picked article, and whether "Move to known" is offered.
// Pure; moved verbatim from app/page.tsx. Phase 5.1 moves the per-drill parts into the drill registry.
import type { Article } from "@/app/word-data";
import type { ProgressMap } from "@/app/types";
import { matchesConjugation, matchesGerman, matchesMeaning, matchesPlural } from "@/lib/answers";
import { meaningAnswer, ukMeaningAnswer } from "@/lib/meanings";
import { required } from "@/lib/progress";
import type { CurrentQuestion } from "@/lib/current-question";
import type { GradeResult } from "@/hooks/use-grading";
import type { useAnswerForm } from "@/hooks/use-answer-form";

export type CheckedOutcome = {
  checked: boolean;
  result: GradeResult | null;
  checkedAnswers: { text: string; ok: boolean }[];
  checkedRows: { person: string; expected: string; answer: string; ok: boolean }[] | null;
  checkedArticle: "" | Article | null;
  canMarkQuestionKnown: boolean;
};

export function checkedOutcome({ checked, result, q, answers, progress, locale }: {
  checked: boolean; result: GradeResult | null; q: CurrentQuestion; answers: ReturnType<typeof useAnswerForm>; progress: ProgressMap; locale: "en" | "uk";
}): CheckedOutcome {
  const { question, resolved, questionStatus, isNoun, conjugationRows, past, pastRows, separablePrompt } = q;
  const { meaning, recall, plural, article, pastAuxiliary, pastParticiple, separableVerb, separablePrefix, conjugationAnswers, pastAnswers } = answers;
  // After Check: what the user typed, part by part, each marked right or wrong (shown in the result card in
  // green or red). The article is shown separately with the article boxes.
  const checkedAnswers: { text: string; ok: boolean }[] = (() => {
    if (!checked || !question) return [];
    const out: { text: string; ok: boolean }[] = [];
    const add = (text: string, ok: boolean) => { if (text.trim()) out.push({ text: text.trim(), ok }); };
    if (resolved === "meaning")
      add(meaning, matchesMeaning(meaning, meaningAnswer(question), locale === "uk" ? ukMeaningAnswer(question) : ""));
    else if (resolved === "recall") add(recall, matchesGerman(recall, question));
    else if (resolved === "forms") add(plural, matchesPlural(plural, question));
    else if (resolved === "past" && past?.kind === "perfekt") {
      if (pastAuxiliary) add(pastAuxiliary, pastAuxiliary === past.auxiliary);
      add(pastParticiple, matchesConjugation(pastParticiple, past.participle));
    } else if (resolved === "separable" && separablePrompt) {
      add(separableVerb, matchesConjugation(separableVerb, separablePrompt.verb));
      add(separablePrefix, matchesConjugation(separablePrefix, separablePrompt.prefix));
    }
    return out;
  })();
  // Conjugation and Past of sein / haben: one row per person (correct form, then a tick or the user's wrong answer).
  const checkedRows: { person: string; expected: string; answer: string; ok: boolean }[] | null = (() => {
    if (!checked || !question) return null;
    const list = resolved === "conjugation" ? conjugationRows : resolved === "past" && past?.kind === "preterite" ? pastRows : null;
    if (!list) return null;
    const answers: Record<string, string> = resolved === "conjugation" ? conjugationAnswers : pastAnswers;
    return list.map(([person, expected]) => {
      const answer = (answers[person] || "").trim();
      return { person, expected, answer, ok: matchesConjugation(answer, expected) };
    });
  })();
  // The picked article is shown as a tag with a tick or a cross for drills that asked for it.
  const checkedArticle = checked && question?.article && ((resolved === "recall" && isNoun) || resolved === "forms")
    ? (article || "")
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
