// The word lists Home works from: all words with the owner's edits, the chosen topic's words, status
// counts (header and Word bank), the Word bank's learning stats, and the words the current mode and
// Practice list may ask (sorted by the order seed). Memos only; moved verbatim from app/page.tsx.
import { useMemo } from "react";
import { GOETHE_WORDS, type VocabWord } from "@/app/word-data";
import { SEPARABLE_PROMPTS } from "@/app/separable-prompts";
import type { Mode, Status, ProgressItem, ProgressMap, WordEdits } from "@/app/types";
import { required, state, answerAccuracySum, answerAccuracyCount } from "@/lib/progress";
import { hasConjugation } from "@/lib/words";
import { hash, seededHash } from "@/lib/session-keys";

export function useWordLists({ custom, wordEdits, topic, progress, mode, focus, orderSeed }: {
  custom: VocabWord[]; wordEdits: WordEdits; topic: string; progress: ProgressMap; mode: Mode; focus: Status | "priority"; orderSeed: string;
}) {
  const words = useMemo(
    () =>
      [...custom, ...GOETHE_WORDS].map((word) => {
        const merged = wordEdits[word.id]
          ? { ...word, ...wordEdits[word.id], id: word.id }
          : word;
        return merged.topic === "Modal verbs"
          ? { ...merged, kind: "modal verb" as const }
          : merged;
      }),
    [custom, wordEdits],
  );
  const topicCounts = useMemo(() => {
    const totals: Record<string, number> = {
      "All words": words.length,
      "My words": custom.length,
    };
    for (const word of words) {
      if (word.topic !== "My words")
        totals[word.topic] = (totals[word.topic] || 0) + 1;
    }
    return totals;
  }, [words, custom]);
  const topicWords = useMemo(
    () =>
      topic === "All words"
        ? words
        : topic === "My words"
          ? words.filter((w) => w.topic === "My words")
          : words.filter((w) => w.topic === topic),
    [words, custom, topic],
  );
  const counts = useMemo(
    () =>
      words.reduce((a, w) => (a[state(w, progress[w.id])]++, a), {
        new: 0,
        learning: 0,
        needs: 0,
        known: 0,
      } as Record<Status, number>),
    [words, progress],
  );
  const bankCounts = useMemo(
    () =>
      topicWords.reduce((totals, word) => {
        totals[state(word, progress[word.id])] += 1;
        return totals;
      }, {
        new: 0,
        learning: 0,
        needs: 0,
        known: 0,
      } as Record<Status, number>),
    [topicWords, progress],
  );
  const bankLearningStats = useMemo(() => {
    const items = topicWords
      .map((word) => progress[word.id])
      .filter((item): item is ProgressItem => Boolean(item));
    const answers = items.reduce((sum, item) => sum + item.seen, 0);
    const accuracySum = items.reduce(
      (sum, item) => sum + answerAccuracySum(item),
      0,
    );
    const accuracyCount = items.reduce(
      (sum, item) => sum + answerAccuracyCount(item),
      0,
    );
    return {
      answers,
      accuracy: accuracyCount
        ? Math.round((accuracySum / accuracyCount) * 100)
        : 0,
      studied: topicWords.length - bankCounts.new,
    };
  }, [topicWords, progress, bankCounts.new]);
  const eligiblePool = useMemo(() => {
    let p = topicWords.filter((w) =>
      mode === "learn"
        ? state(w, progress[w.id]) === "new"
        : mode === "refresh"
          ? state(w, progress[w.id]) === "known"
          : state(w, progress[w.id]) !== "new",
    );
    if (focus !== "priority" && mode !== "learn" && mode !== "refresh")
      p = p.filter((w) => state(w, progress[w.id]) === focus);
    if (mode === "forms") p = p.filter((w) => required(w).includes("forms"));
    if (mode === "conjugation" || mode === "conjugation_irregular") p = p.filter(hasConjugation);
    if (mode === "conjugation_irregular") p = p.filter((w) => w.irregularPresent);
    if (mode === "past") p = p.filter((w) => Boolean(w.past));
    if (mode === "separable") p = p.filter((w) => w.kind === "verb" && Boolean(SEPARABLE_PROMPTS[w.german]));
    return p.sort((a, b) => {
      const order = { learning: 0, needs: 1, known: 2, new: 3 };
      const priorityOrder =
        focus === "priority" && mode !== "learn" && mode !== "refresh"
          ? order[state(a, progress[a.id])] -
            order[state(b, progress[b.id])]
          : 0;
      return (
        priorityOrder ||
        seededHash(orderSeed, a.id) - seededHash(orderSeed, b.id) ||
        hash(a.id) - hash(b.id)
      );
    });
  }, [topicWords, mode, focus, progress, orderSeed]);
  return { words, topicCounts, topicWords, counts, bankCounts, bankLearningStats, eligiblePool };
}
