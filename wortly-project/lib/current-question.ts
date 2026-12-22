// The current question and what Home derives from it: which drill it is shown in (Smart mix and
// Refresh known rotate drills per word), its rows, whether Check is ready, tip, hint and the cards
// waiting underneath in Sort new words. Pure; moved verbatim from app/page.tsx.
import { CONJUGATION_PERSONS, type ConjugationPerson, type VocabWord } from "@/app/word-data";
import { SEPARABLE_PROMPTS } from "@/app/separable-prompts";
import type { Mode, ProgressMap } from "@/app/types";
import { required, state } from "@/lib/progress";
import { hash } from "@/lib/session-keys";
import { seedCount } from "@/lib/session-order";
import { memoryTip } from "@/lib/tips";
import { defaultHint } from "@/lib/words";
import { drillOf } from "@/lib/drills";

export type QuestionAnswers = {
  conjugationAnswers: Partial<Record<ConjugationPerson, string>>;
  pastAuxiliary: "haben" | "sein" | "";
  pastParticiple: string;
  pastAnswers: Partial<Record<ConjugationPerson, string>>;
  separableVerb: string;
  separablePrefix: string;
};

export function currentQuestion({ queue, mode, progress, orderSeed, refreshRound, answers, tips, hints, locale }: {
  queue: VocabWord[]; mode: Mode; progress: ProgressMap; orderSeed: string; refreshRound: number;
  answers: QuestionAnswers; tips: Record<string, string>; hints: Record<string, string>; locale: "en" | "uk";
}) {
  const { conjugationAnswers, pastAuxiliary, pastParticiple, pastAnswers, separableVerb, separablePrefix } = answers;
  const focusedQueue = queue;
  const question = focusedQueue[0];
  const questionToken = question?.id;
  const questionStatus = question ? state(question, progress[question.id]) : "new";
  const resolved: Mode = question
    ? mode === "smart"
      ? (() => {
          // Mix exercise types: pick one of the word's unfinished drills, stable for this session.
          // Each restart of the list moves every word on to its next drill (no repeat of last time).
          const all = required(question);
          const open = all.filter((m) => !progress[question.id]?.passed?.[m]);
          const pool = open.length ? open : all;
          return pool[(hash(question.id) + seedCount(orderSeed)) % pool.length] || "recall";
        })()
      : mode === "refresh"
        ? required(question)[
            (hash(question.id) + refreshRound) % required(question).length
          ] ||
          "recall"
        : mode === "conjugation_irregular"
          ? "conjugation"
        : mode
    : mode;
  const isNoun = question?.kind === "noun" && !!question.article;
  const conjugationRows = question?.conjugation
    ? CONJUGATION_PERSONS.map(
        (person) => [person, question.conjugation![person]] as const,
      )
    : [];
  const conjugationReady =
    conjugationRows.length > 0 &&
    conjugationRows.every(([person]) => Boolean(conjugationAnswers[person]?.trim()));
  const past = question?.past;
  const pastRows = past?.kind === "preterite"
    ? CONJUGATION_PERSONS.map((person) => [person, past[
        person === "er/sie/es" ? "er" : person === "sie/Sie" ? "sie" : person
      ]] as const)
    : [];
  const pastReady = past?.kind === "perfekt"
    ? Boolean(pastAuxiliary && pastParticiple.trim())
    : pastRows.length > 0 && pastRows.every(([person]) => Boolean(pastAnswers[person]?.trim()));
  const separablePrompt = question ? SEPARABLE_PROMPTS[question.german] : undefined;
  const separableReady = Boolean(separableVerb.trim() && separablePrefix.trim());
  const questionTip = question ? memoryTip(question, tips) : "";
  const nextQuestion = focusedQueue[1];
  const afterNextQuestion = focusedQueue[2];
  const questionHint = question
    ? (hints[question.id] || "").trim() || (drillOf(resolved)?.builtInHint ? defaultHint(question.id, locale) : "")
    : "";
  return { question, questionToken, questionStatus, resolved, isNoun, conjugationRows, conjugationReady, past, pastRows, pastReady, separablePrompt, separableReady, questionTip, nextQuestion, afterNextQuestion, questionHint };
}

export type CurrentQuestion = ReturnType<typeof currentQuestion>;
