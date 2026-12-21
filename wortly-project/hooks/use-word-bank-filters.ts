// Word bank filters: search, status, kind, accuracy range, the "Load more" window and Copy list (moved verbatim from app/page.tsx).
import { useDeferredValue, useMemo, useState } from "react";
import type { VocabWord, WordKind } from "@/app/word-data";
import type { ProgressMap, Status } from "@/app/types";
import { WORD_BANK_BATCH } from "@/app/config";
import { clean } from "@/lib/answers";
import { answerAccuracy, state } from "@/lib/progress";
import { toast } from "sonner";
import { label, pluralText, hasConjugation, conjugationText } from "@/lib/words";
import { localizeText } from "@/lib/localize";

export function useWordBankFilters(topicWords: VocabWord[], progress: ProgressMap, locale: "en" | "uk") {
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [visibleWordCount, setVisibleWordCount] = useState(WORD_BANK_BATCH);
  const [bankStatus, setBankStatus] = useState<Status | "all">("all");
  const [bankKind, setBankKind] = useState<WordKind | "all">("all");
  const [bankAccuracyMin, setBankAccuracyMin] = useState(0);
  const [bankAccuracyMax, setBankAccuracyMax] = useState(100);
  const filtered = useMemo(() => {
    const q = clean(deferredSearch);
    const matchesAccuracy = (w: VocabWord) => {
      if (bankAccuracyMin === 0 && bankAccuracyMax === 100) return true;
      const accuracy = answerAccuracy(progress[w.id]);
      if (accuracy === null) return false;
      return accuracy >= bankAccuracyMin && accuracy <= bankAccuracyMax;
    };
    return topicWords.filter(
      (w) =>
        (bankStatus === "all" || state(w, progress[w.id]) === bankStatus) &&
        (bankKind === "all" || w.kind === bankKind) &&
        matchesAccuracy(w) &&
        (!q ||
          clean(
            `${label(w)} ${w.meaning} ${w.example || ""} ${w.kind}`,
          ).includes(q)),
    );
  }, [topicWords, deferredSearch, bankStatus, bankKind, bankAccuracyMin, bankAccuracyMax, progress]);
  const displayedWords = useMemo(
    () => filtered.slice(0, visibleWordCount),
    [filtered, visibleWordCount],
  );
  const copyFiltered = async () => {
    const text = filtered
      .map(
        (w, i) =>
          `${i + 1}. ${label(w)} — ${w.meaning}${w.kind === "noun" ? ` · plural: ${pluralText(w)}` : hasConjugation(w) ? ` · forms: ${conjugationText(w)}` : ""}`,
      )
      .join("\n");
    if (!text) return toast.error(localizeText("No words match these filters", locale));
    await navigator.clipboard.writeText(text);
    toast.success(localizeText(`${filtered.length} words copied`, locale));
  };
  return {
    search, setSearch, visibleWordCount, setVisibleWordCount, bankStatus, setBankStatus, bankKind, setBankKind,
    bankAccuracyMin, setBankAccuracyMin, bankAccuracyMax, setBankAccuracyMax, filtered, displayedWords, copyFiltered,
  };
}
