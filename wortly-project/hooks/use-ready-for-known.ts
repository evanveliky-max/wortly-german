// The words offered for Known on the stats screens: the round's words on a round break, the whole list's words
// on the end screen. None in Sort new words (nothing is answered) and Refresh known (already Known).
import { useMemo } from "react";
import type { VocabWord } from "@/app/word-data";
import type { Mode, ProgressMap } from "@/app/types";
import type { sessionRounds } from "@/lib/rounds";
import { readyForKnown } from "@/lib/mastery";

export function useReadyForKnown({ mode, pool, sessionDone, progress, rounds, showComplete, knownAfter }: { mode: Mode; pool: VocabWord[]; sessionDone: string[]; progress: ProgressMap; rounds: ReturnType<typeof sessionRounds>; showComplete: boolean; knownAfter: number }) {
  const { roundBreak, roundStart, roundTotal } = rounds;
  return useMemo(() => {
    if (mode === "learn" || mode === "refresh" || (!roundBreak && !showComplete)) return [];
    const byId = new Map(pool.map((word) => [word.id, word]));
    const done = sessionDone.flatMap((id) => byId.get(id) ?? []);
    return readyForKnown(roundBreak ? done.slice(roundStart, roundStart + roundTotal) : done, progress, knownAfter);
  }, [mode, pool, sessionDone, progress, roundBreak, roundStart, roundTotal, showComplete, knownAfter]);
}
