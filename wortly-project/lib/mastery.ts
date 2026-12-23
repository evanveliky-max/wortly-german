// When is a word ready for Known: every exercise available for it answered correctly `times` times
// (Settings, "Correct answers before Known"). Pure, unit tested. Correct answers are counted per drill in
// ProgressItem.drillCorrect, in total (not in a row); they start again when the word leaves Known or is
// moved by hand to Learning or Needs practice.
// The other way round, a Known word goes back to practice after `times` mistakes (Settings, "Mistakes before Needs
// practice"): ProgressItem.knownMistakes, all exercises together, in total since the word became Known.
import type { VocabWord } from "@/app/word-data";
import type { Drill, ProgressItem, ProgressMap, Status } from "@/app/types";
import { KNOWN_AFTER_DEFAULT, KNOWN_AFTER_MAX, KNOWN_AFTER_MIN, PRACTICE_AFTER_DEFAULT } from "@/app/config";
import { DRILL_LIST } from "@/lib/drills";
import { state } from "@/lib/progress";

export type DrillCounts = Partial<Record<Drill, number>>;

/** Every drill that can ask this word (the drills menu's own list filter). */
export const availableDrills = (word: VocabWord): Drill[] =>
  DRILL_LIST.filter((drill) => drill.eligible(word)).map((drill) => drill.id);

/** Correct answers per drill. Progress saved before the counting starts with 1 for each drill whose last answer was right. */
export const drillCounts = (item?: ProgressItem): DrillCounts =>
  item?.drillCorrect ??
  Object.fromEntries(Object.entries(item?.passed ?? {}).filter(([, ok]) => ok).map(([drill]) => [drill, 1]));

/** The counts after one more checked answer. */
export const countAnswer = (item: ProgressItem, drill: Drill, perfect: boolean): DrillCounts => {
  const counts = drillCounts(item);
  return perfect ? { ...counts, [drill]: (counts[drill] ?? 0) + 1 } : counts;
};

/** The counts after a move to `next`: back to zero, unless the word becomes Known or keeps its status. */
export const countsAfterMove = (item: ProgressItem, next: Status): DrillCounts =>
  next === "known" || item.status === next ? drillCounts(item) : {};

/** A word moved to `next` by hand. */
export const movedTo = (old: ProgressItem | undefined, next: Status): ProgressItem => {
  const item = old ?? { seen: 0, earned: 0, possible: 0 };
  return { ...item, statsVersion: 2, status: next, known: next === "known", drillCorrect: countsAfterMove(item, next), knownMistakes: 0 };
};

/** Mistakes as a Known word after one more checked answer: any part wrong is one mistake, a right answer keeps the count. */
export const countKnownMistake = (item: ProgressItem, status: Status, perfect: boolean): number =>
  (item.knownMistakes ?? 0) + (status === "known" && !perfect ? 1 : 0);

/** Known words with at least `times` mistakes since they became Known, in the given order. */
export const backToPractice = (words: VocabWord[], progress: ProgressMap, times: number): VocabWord[] =>
  words.filter((word) => state(word, progress[word.id]) === "known" && (progress[word.id]?.knownMistakes ?? 0) >= times);

/** Learning and Needs practice words that are ready for Known, in the given order. */
export function readyForKnown(words: VocabWord[], progress: ProgressMap, times: number): VocabWord[] {
  return words.filter((word) => {
    const item = progress[word.id];
    const status = state(word, item);
    if (status !== "learning" && status !== "needs") return false;
    const counts = drillCounts(item);
    return availableDrills(word).every((drill) => (counts[drill] ?? 0) >= times);
  });
}

/** A whole number inside the allowed range; anything unreadable is the default. */
function clampTimes(value: unknown, fallback: number): number {
  const n = typeof value === "string" && value.trim() ? Number(value) : typeof value === "number" ? value : NaN;
  return Number.isFinite(n) ? Math.min(KNOWN_AFTER_MAX, Math.max(KNOWN_AFTER_MIN, Math.round(n))) : fallback;
}
export const clampKnownAfter = (value: unknown) => clampTimes(value, KNOWN_AFTER_DEFAULT);
export const clampPracticeAfter = (value: unknown) => clampTimes(value, PRACTICE_AFTER_DEFAULT);
