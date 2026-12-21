// Round screens: the score at the end of each round (Practice, Refresh known) and the
// added / skipped counts of Sort new words. Moved verbatim from Home.
import { useEffect, useMemo, useState } from "react";
import type { VocabWord } from "@/app/word-data";
import type { Mode, Status, ProgressMap, SessionScore } from "@/app/types";
import { EMPTY_SESSION_SCORE } from "@/app/config";
import { restoreSessionScores } from "@/lib/storage";
import { scoreSessionKey } from "@/lib/session-keys";
import { state } from "@/lib/progress";
import { STORAGE_KEYS } from "@/lib/storage-keys";

export function useRoundMarks({ ready, mode, topic, focus, refreshRound, orderSeed, roundBreak, roundNumber, sessionScore }: { ready: boolean; mode: Mode; topic: string; focus: Status | "priority"; refreshRound: number; orderSeed: string; roundBreak: boolean; roundNumber: number; sessionScore: SessionScore }) {
  // Practice and Refresh rounds: the session score (cumulative) at the end of each round, saved inside
  // wortly-session-scores-v1 under "<score key>|<order seed>|round:<n>". A new run of the list gets a new
  // seed, so old marks never mix in; marks of the same list with another seed are pruned on write.
  const scoreKeyNow = scoreSessionKey(mode, topic, focus, refreshRound);
  const roundMarkPrefix = `${scoreKeyNow}|${orderSeed}|round:`;
  const [roundMarks, setRoundMarks] = useState<{ prefix: string; marks: Record<number, SessionScore> }>({ prefix: "", marks: {} });
  const marks = roundMarks.prefix === roundMarkPrefix ? roundMarks.marks : null;
  useEffect(() => {
    if (!ready || marks) return;
    const loaded: Record<number, SessionScore> = {};
    for (const [key, value] of Object.entries(restoreSessionScores()))
      if (key.startsWith(roundMarkPrefix)) loaded[Number(key.slice(roundMarkPrefix.length))] = value;
    setRoundMarks({ prefix: roundMarkPrefix, marks: loaded });
  }, [ready, marks, roundMarkPrefix]);
  useEffect(() => {
    if (!ready || !roundBreak || mode === "learn" || !marks) return;
    const saved = marks[roundNumber];
    if (saved && JSON.stringify(saved) === JSON.stringify(sessionScore)) return;
    setRoundMarks({ prefix: roundMarkPrefix, marks: { ...marks, [roundNumber]: sessionScore } });
    try {
      const scores = restoreSessionScores();
      for (const key of Object.keys(scores))
        if (key.startsWith(`${scoreKeyNow}|`) && !key.startsWith(roundMarkPrefix)) delete scores[key];
      scores[`${roundMarkPrefix}${roundNumber}`] = sessionScore;
      localStorage.setItem(STORAGE_KEYS.sessionScores, JSON.stringify(scores));
    } catch { /* Stats per round are a convenience; the session itself is saved elsewhere. */ }
  }, [ready, roundBreak, mode, marks, roundNumber, sessionScore, roundMarkPrefix, scoreKeyNow]);
  const scoreBetween = (end: SessionScore, start: SessionScore): SessionScore => ({
    attempts: end.attempts - start.attempts,
    correct: end.correct - start.correct,
    withErrors: end.withErrors - start.withErrors,
    accuracySum: end.accuracySum - start.accuracySum,
  });
  // Score of round n (1-based) on its break screen; null when the mark it starts from is missing
  // (a session started before rounds).
  const roundScore = (n: number): SessionScore | null => {
    const start = n === 1 ? EMPTY_SESSION_SCORE : marks?.[n - 1];
    return start ? scoreBetween(sessionScore, start) : null;
  };
  return { roundScore };
}

export function useSortCounts({ mode, pool, sessionDone, progress }: { mode: Mode; pool: VocabWord[]; sessionDone: string[]; progress: ProgressMap }) {
  // Sort new words: words added / skipped in a slice of the sorted list.
  const sortedIds = useMemo(() => {
    if (mode !== "learn") return [];
    const inPool = new Set(pool.map((word) => word.id));
    return sessionDone.filter((id) => inPool.has(id));
  }, [mode, pool, sessionDone]);
  const sortCounts = (from: number, to: number) => {
    const byId = new Map(pool.map((word) => [word.id, word]));
    const ids = sortedIds.slice(from, to);
    const added = ids.filter((id) => {
      const word = byId.get(id);
      return word && state(word, progress[id]) !== "new";
    }).length;
    return { added, skipped: ids.length - added };
  };
  return { sortCounts };
}
