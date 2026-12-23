// Moving words between New, Learning, Needs practice and Known by hand: from a Word bank card
// (changeWordStatus) and from the session's word menu (moveCurrentWordTo, which also takes the word
// out of the current session). Moved verbatim from app/page.tsx.
import { useCallback, type Dispatch, type SetStateAction } from "react";
import { toast } from "sonner";
import type { VocabWord } from "@/app/word-data";
import type { Mode, Status, ProgressMap } from "@/app/types";
import { movedTo } from "@/lib/mastery";
import { label } from "@/lib/words";
import { stateLabel } from "@/lib/labels";
import { localizeText } from "@/lib/localize";

type Setter<T> = Dispatch<SetStateAction<T>>;

export function useWordStatus({ locale, question, questionToken, mode, setProgress, setRefreshIds, setSessionDone, setHistoryEvent, reset }: { locale: "en" | "uk"; question: VocabWord | undefined; questionToken: string | undefined; mode: Mode; setProgress: Setter<ProgressMap>; setRefreshIds: Setter<string[] | null>; setSessionDone: Setter<string[]>; setHistoryEvent: Setter<number>; reset: () => void }) {
  const changeWordStatus = useCallback((w: VocabWord, nextStatus: Status) => {
    setProgress((p) => ({ ...p, [w.id]: movedTo(p[w.id], nextStatus) }));
    toast.success(localizeText(`${label(w)} moved to ${stateLabel[nextStatus]}`, locale));
  }, []);
  const moveCurrentWordTo = (nextStatus: Exclude<Status, "new">) => {
    if (!question) return;
    setProgress((p) => ({ ...p, [question.id]: movedTo(p[question.id], nextStatus) }));
    if (mode === "refresh")
      setRefreshIds((ids) => ids?.filter((id) => id !== question.id) || []);
    else
      setSessionDone((ids) =>
        ids.includes(questionToken!) ? ids : [...ids, questionToken!],
      );
    setHistoryEvent((event) => event + 1);
    toast.success(localizeText(`${label(question)} moved to ${stateLabel[nextStatus]}`, locale));
    reset();
  };
  // The offers on the round and session stats: one word or all of them. The list on screen is already answered.
  const moveWords = (list: VocabWord[], nextStatus: "known" | "needs") => {
    if (list.length === 1) return changeWordStatus(list[0], nextStatus);
    setProgress((p) => ({ ...p, ...Object.fromEntries(list.map((w) => [w.id, movedTo(p[w.id], nextStatus)])) }));
    toast.success(localizeText(`${list.length} words moved to ${stateLabel[nextStatus]}`, locale));
  };
  return { changeWordStatus, moveCurrentWordTo, moveWords };
}
