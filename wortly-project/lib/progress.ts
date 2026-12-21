// Per-word progress: required drills, status, answer counts and accuracy, stat migrations (moved from app/page.tsx).
import { VocabWord } from "@/app/word-data";
import { Drill, ProgressItem, Status } from "@/app/types";
import { hasConjugation, hasPlural } from "@/lib/words";

export const required = (w: VocabWord): Drill[] =>
  hasConjugation(w)
    ? ["meaning", "recall", "conjugation"]
    : hasPlural(w)
      ? ["meaning", "recall", "forms"]
      : ["meaning", "recall"];
export const inferLegacyStatus = (w: VocabWord | undefined, p?: ProgressItem): Status =>
  !p?.seen
    ? "new"
    : p.known === true
      ? "known"
      : p.lastPerfect === false
        ? "needs"
        : p.known === false
          ? "learning"
          : w && required(w).every((m) => p.passed?.[m])
            ? "known"
            : "learning";
export const state = (w: VocabWord, p?: ProgressItem): Status =>
  p?.status ?? inferLegacyStatus(w, p);
export const legacyMistakes = (item: ProgressItem) =>
  Math.min(item.seen, Math.max(0, item.possible - item.earned));
export const answerMistakes = (item: ProgressItem) =>
  typeof item.mistakes === "number" ? item.mistakes : legacyMistakes(item);
export const answerCorrect = (item: ProgressItem) =>
  typeof item.correct === "number"
    ? item.correct
    : Math.max(0, item.seen - answerMistakes(item));
export const answerAccuracySum = (item: ProgressItem) =>
  typeof item.accuracySum === "number"
    ? item.accuracySum
    : item.possible && item.seen
      ? (item.earned / item.possible) * item.seen
      : 0;
export const answerAccuracyCount = (item: ProgressItem) =>
  typeof item.accuracyCount === "number" ? item.accuracyCount : item.seen;
export const answerAccuracy = (item?: ProgressItem) => {
  if (!item) return null;
  const accuracyCount = answerAccuracyCount(item);
  return accuracyCount
    ? Math.round((answerAccuracySum(item) / accuracyCount) * 100)
    : null;
};
export const normalizeAnswerStats = (item: ProgressItem): ProgressItem => {
  const mistakes = answerMistakes(item);
  const correct = answerCorrect(item);
  if (item.statsVersion === 2)
    return { ...item, correct, mistakes };

  // Older versions counted the first status change as a successful attempt.
  // A real checked answer always adds at least one possible point.
  if (item.possible === 0)
    return { ...item, seen: 0, correct: 0, mistakes: 0, statsVersion: 2 };

  const hasStatusSeed =
    item.status !== "new" && item.seen > 0 && correct > 0;
  return {
    ...item,
    seen: item.seen - (hasStatusSeed ? 1 : 0),
    correct: correct - (hasStatusSeed ? 1 : 0),
    mistakes,
    statsVersion: 2,
  };
};
export const normalizeAccuracyStats = (item: ProgressItem): ProgressItem => {
  if (
    typeof item.accuracySum === "number" &&
    typeof item.accuracyCount === "number"
  )
    return item;

  // Exact scores for older individual attempts were not stored. Preserve the
  // existing visible accuracy as the starting average, weighted by attempt.
  return {
    ...item,
    accuracySum: answerAccuracySum(item),
    accuracyCount: answerAccuracyCount(item),
  };
};
