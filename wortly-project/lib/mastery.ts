// When is a word ready for Known: every exercise available for it answered correctly `times` times
// (Settings, "Correct answers before Known"). Pure, unit tested. Correct answers are counted per drill in
// ProgressItem.drillCorrect, in total (not in a row); they start again when the word leaves Known or is
// moved by hand to Learning or Needs practice.
import type { VocabWord } from "@/app/word-data";
import type { Drill, ProgressItem, ProgressMap, Status } from "@/app/types";
import { KNOWN_AFTER_DEFAULT, KNOWN_AFTER_MAX, KNOWN_AFTER_MIN } from "@/app/config";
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
export function clampKnownAfter(value: unknown): number {
  const n = typeof value === "string" && value.trim() ? Number(value) : typeof value === "number" ? value : NaN;
  return Number.isFinite(n) ? Math.min(KNOWN_AFTER_MAX, Math.max(KNOWN_AFTER_MIN, Math.round(n))) : KNOWN_AFTER_DEFAULT;
}
