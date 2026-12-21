// Grading the current question: Check (score the answer, update progress, stats and the mascot),
// Next, Skip and Sort new words' add. Moved verbatim from Home; Phase 5.1 replaces the per-drill
// if-chain in check() with the drill registry.
import type { Dispatch, SetStateAction } from "react";
import { toast } from "sonner";
import type { ConjugationPerson, VocabWord } from "@/app/word-data";
import type { SeparablePrompt } from "@/app/separable-prompts";
import type { Drill, Mode, Status, ProgressMap, SessionScore } from "@/app/types";
import { matchesConjugation, matchesGerman, matchesMeaning, matchesPlural } from "@/lib/answers";
import { answerAccuracySum, answerAccuracyCount, answerCorrect, answerMistakes } from "@/lib/progress";
import { hasPlural, label } from "@/lib/words";
import { meaningAnswer, ukMeaningAnswer } from "@/lib/meanings";
import { localizeText } from "@/lib/localize";
import { playWord, playPlural } from "@/lib/speech";
import type { useAnswerForm } from "@/hooks/use-answer-form";

type Setter<T> = Dispatch<SetStateAction<T>>;
export type GradeResult = { earned: number; possible: number };

/** The current question as Home works it out. */
export type QuestionView = {
  question: VocabWord | undefined;
  questionToken: string | undefined;
  questionStatus: Status;
  resolved: Mode;
  isNoun: boolean;
  conjugationRows: ReadonlyArray<readonly [ConjugationPerson, string]>;
  past: VocabWord["past"];
  pastRows: ReadonlyArray<readonly [ConjugationPerson, string]>;
  separablePrompt: SeparablePrompt | undefined;
};

export type GradingState = {
  locale: "en" | "uk";
  mode: Mode;
  progress: ProgressMap;
  setProgress: Setter<ProgressMap>;
  checked: boolean;
  setChecked: Setter<boolean>;
  result: GradeResult | null;
  setResult: Setter<GradeResult | null>;
  setSessionScore: Setter<SessionScore>;
  setHistoryEvent: Setter<number>;
  setRefreshIds: Setter<string[] | null>;
  setSessionDone: Setter<string[]>;
  streak: number;
  setStreak: Setter<number>;
  setStreakBroke: Setter<boolean>;
  setCheer: Setter<number>;
  reset: () => void;
};

export function useGrading(view: QuestionView, answers: ReturnType<typeof useAnswerForm>, gradingState: GradingState) {
  const { question, questionToken, questionStatus, resolved, isNoun, conjugationRows, past, pastRows, separablePrompt } = view;
  const { meaning, recall, article, plural, conjugationAnswers, pastAuxiliary, pastParticiple, pastAnswers, separableVerb, separablePrefix, setShakeId, setShaking } = answers;
  const { locale, mode, progress, setProgress, checked, setChecked, result, setResult, setSessionScore, setHistoryEvent, setRefreshIds, setSessionDone, streak, setStreak, setStreakBroke, setCheer, reset } = gradingState;
  const stage =(earned: number, possible: number) => {
    if (!question || checked) return;
    const old = progress[question.id] || { seen: 0, earned: 0, possible: 0 };
    const perfect = earned === possible;
    const nextProgress: ProgressMap = {
      ...progress,
      [question.id]: {
        ...old,
        seen: old.seen + 1,
        earned: old.earned + earned,
        possible: old.possible + possible,
        accuracySum: answerAccuracySum(old) + earned / possible,
        accuracyCount: answerAccuracyCount(old) + 1,
        statsVersion: 2,
        correct: answerCorrect(old) + (perfect ? 1 : 0),
        mistakes: answerMistakes(old) + (perfect ? 0 : 1),
        status: old.status ?? questionStatus,
        known: (old.status ?? questionStatus) === "known",
      },
    };
    setProgress(nextProgress);
    setSessionScore((score) => ({
      attempts: score.attempts + 1,
      correct: score.correct + (perfect ? 1 : 0),
      withErrors: score.withErrors + (perfect ? 0 : 1),
      accuracySum: score.accuracySum + earned / possible,
    }));
    setHistoryEvent((event) => event + 1);
    setStreak((s) => (perfect ? s + 1 : 0));
    setStreakBroke(!perfect && streak >= 2);
    if (perfect) setCheer((c) => c + 1);
    setResult({ earned, possible });
    setChecked(true);
    if (resolved === "forms" && hasPlural(question)) playPlural(question);
    else playWord(question);
    requestAnimationFrame(() => {
      const body = document.querySelector<HTMLElement>(".session-window .practice-card");
      if (body) {
        if (body.scrollHeight > body.clientHeight) {
          // Show the result card from its top; if card and buttons do not fit, keep the buttons (Next) in view.
          const res = body.querySelector<HTMLElement>("[data-result]");
          const actions = body.querySelector<HTMLElement>(".result-actions");
          const offset = (el: HTMLElement, edge: "top" | "bottom") =>
            el.getBoundingClientRect()[edge] - body.getBoundingClientRect().top + body.scrollTop;
          let top = res ? offset(res, "top") - 6 : body.scrollHeight;
          if (res && actions && offset(actions, "bottom") + 8 - top > body.clientHeight)
            top = offset(actions, "bottom") + 8 - body.clientHeight;
          body.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
        }
        return;
      }
      document
        .querySelector("[data-result]")
        ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  };
  const check = () => {
    if (!question) return;
    // An article is required before checking: shake the picker instead.
    const needsArticle = (resolved === "recall" && isNoun) || resolved === "forms";
    if (needsArticle && !article) {
      setShakeId((n) => n + 1);
      setShaking(true);
      window.setTimeout(() => setShaking(false), 450);
      return;
    }
    if (resolved === "meaning")
      stage(matchesMeaning(meaning, meaningAnswer(question), locale === "uk" ? ukMeaningAnswer(question) : "") ? 1 : 0, 1);
    else if (resolved === "recall")
      stage(
        (matchesGerman(recall, question) ? 1 : 0) +
          (isNoun && article === question.article ? 1 : 0),
        isNoun ? 2 : 1,
      );
    else if (resolved === "forms")
      stage(
        (article === question.article ? 1 : 0) +
          (matchesPlural(plural, question) ? 1 : 0),
        2,
      );
    else if (resolved === "conjugation")
      stage(
        conjugationRows.filter(([person, expected]) =>
          matchesConjugation(conjugationAnswers[person] || "", expected),
        ).length,
        conjugationRows.length,
      );
    else if (resolved === "past" && past?.kind === "perfekt")
      stage(
        (pastAuxiliary === past.auxiliary ? 1 : 0) +
        (matchesConjugation(pastParticiple, past.participle) ? 1 : 0),
        2,
      );
    else if (resolved === "past" && past?.kind === "preterite")
      stage(pastRows.filter(([person, expected]) => matchesConjugation(pastAnswers[person] || "", expected)).length, 6);
    else if (resolved === "separable" && separablePrompt)
      stage(
        (matchesConjugation(separableVerb, separablePrompt.verb) ? 1 : 0) +
          (matchesConjugation(separablePrefix, separablePrompt.prefix) ? 1 : 0),
        2,
      );
  };
  const advanceNow = (
    keepKnown = false,
    markKnown = false,
    moveToPractice = false,
  ) => {
    if (!question || !result) return;
    const drill = resolved as Drill;
    const perfect = result.earned === result.possible;
    setProgress((p) => {
      const old = p[question.id] || { seen: 0, earned: 0, possible: 0 };
      const nextStatus: Status = markKnown
        ? "known"
          : moveToPractice
            ? "needs"
            : keepKnown
              ? "known"
              : old.status ?? questionStatus;
      return {
        ...p,
        [question.id]: {
          ...old,
          status: nextStatus,
          known: nextStatus === "known",
          lastPerfect: perfect,
          passed: { ...old.passed, [drill]: perfect },
        },
      };
    });
    if (questionStatus === "known" && moveToPractice)
      toast.info(localizeText(`${label(question)} moved from Known to practice`, locale));
    if (mode === "refresh")
      setRefreshIds((ids) => ids?.filter((id) => id !== question.id) || []);
    else
      setSessionDone((ids) =>
        ids.includes(questionToken!) ? ids : [...ids, questionToken!],
      );
    setHistoryEvent((event) => event + 1);
    reset();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const addLearningNow = () => {
    if (!question) return;
    setProgress((p) => ({
      ...p,
      [question.id]: {
        ...(p[question.id] || { seen: 0, earned: 0, possible: 0 }),
        statsVersion: 2,
        status: "learning",
        known: false,
      },
    }));
    setSessionDone((ids) => [...ids, question.id]);
    setHistoryEvent((event) => event + 1);
    reset();
  };
  const skipNow = () => {
    if (question && result) {
      const drill = resolved as Drill;
      setProgress((p) => {
        const old = p[question.id] || { seen: 0, earned: 0, possible: 0 };
        const perfect = result.earned === result.possible;
        return {
          ...p,
          [question.id]: {
            ...old,
            status: old.status ?? questionStatus,
            known: (old.status ?? questionStatus) === "known",
            passed: { ...old.passed, [drill]: perfect },
          },
        };
      });
    }
    if (question && mode === "refresh")
      setRefreshIds((ids) => ids?.filter((id) => id !== question.id) || []);
    else if (question)
      setSessionDone((ids) =>
        ids.includes(questionToken!) ? ids : [...ids, questionToken!],
      );
    if (question) setHistoryEvent((event) => event + 1);
    reset();
  };
  return { check, advanceNow, addLearningNow, skipNow };
}
