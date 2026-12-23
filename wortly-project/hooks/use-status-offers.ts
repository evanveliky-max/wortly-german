// The words offered on the stats screens for Known, and Known words offered for Needs practice: the round's words on
// a round break, the whole list's words on the end screen. None in Sort new words (nothing is answered there).
import { useMemo } from "react";
import type { VocabWord } from "@/app/word-data";
import type { Mode, ProgressMap } from "@/app/types";
import type { sessionRounds } from "@/lib/rounds";
import { backToPractice, readyForKnown } from "@/lib/mastery";

const NONE = { readyWords: [], slippedWords: [] };

export function useStatusOffers({ mode, pool, sessionDone, refreshIds, progress, rounds, showComplete, knownAfter, practiceAfter }: { mode: Mode; pool: VocabWord[]; sessionDone: string[]; refreshIds: string[] | null; progress: ProgressMap; rounds: ReturnType<typeof sessionRounds>; showComplete: boolean; knownAfter: number; practiceAfter: number }): { readyWords: VocabWord[]; slippedWords: VocabWord[] } {
  const { roundBreak, roundStart, roundTotal } = rounds;
  return useMemo(() => {
    if (mode === "learn" || (!roundBreak && !showComplete)) return NONE;
    let done: VocabWord[];
    if (mode === "refresh") {
      // Refresh keeps only the words still to come, in pool order: the round's words are the last ones that left.
      const left = new Set(refreshIds);
      done = pool.filter((word) => !left.has(word.id));
      if (roundBreak) done = done.slice(-roundTotal);
    } else {
      const byId = new Map(pool.map((word) => [word.id, word]));
      done = sessionDone.flatMap((id) => byId.get(id) ?? []);
      if (roundBreak) done = done.slice(roundStart, roundStart + roundTotal);
    }
    return { readyWords: readyForKnown(done, progress, knownAfter), slippedWords: backToPractice(done, progress, practiceAfter) };
  }, [mode, pool, sessionDone, refreshIds, progress, roundBreak, roundStart, roundTotal, showComplete, knownAfter, practiceAfter]);
}
