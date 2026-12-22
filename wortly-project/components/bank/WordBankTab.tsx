// The Word bank tab: toolbar, stats, word cards and Show more (moved verbatim from app/page.tsx).
import { type Dispatch, type SetStateAction } from "react";
import { BankToolbar } from "@/components/bank/BankToolbar";
import { BankStats } from "@/components/bank/BankStats";
import { WordBankGrid } from "@/components/bank/WordBankGrid";
import { Button } from "@/components/ui/button";
import { WORD_BANK_BATCH } from "@/app/config";
import type { VocabWord } from "@/app/word-data";
import type { Status, ProgressMap, ProgressItem } from "@/app/types";
import { useLocalized } from "@/lib/localize";
import { useGradualList } from "@/hooks/use-gradual-list";
import type { useWordBankFilters } from "@/hooks/use-word-bank-filters";

export type WordBankTabProps = {
  filters: ReturnType<typeof useWordBankFilters>;
  topic: string;
  bankLearningStats: { answers: number; accuracy: number; studied: number; };
  topicWords: VocabWord[];
  setTab: Dispatch<SetStateAction<string>>;
  bankCounts: Record<Status, number>;
  progress: ProgressMap;
  tips: Record<string, string>;
  openEdit: (w: VocabWord, itemProgress?: ProgressItem | undefined, personalTip?: string | undefined) => void;
  changeWordStatus: (w: VocabWord, nextStatus: Status) => void;
};

export function WordBankTab({ filters, topic, bankLearningStats, topicWords, setTab, bankCounts, progress, tips, openEdit, changeWordStatus }: WordBankTabProps) {
  const { filtered, setVisibleWordCount, displayedWords } = filters;
  const shownWords = useGradualList(displayedWords);
  const localize = useLocalized();
  return localize((
    <section className="bank">
      <BankToolbar topic={topic} filters={filters} />
      <BankStats topic={topic} bankLearningStats={bankLearningStats} topicWords={topicWords} setTab={setTab} bankCounts={bankCounts} />
      <WordBankGrid
        words={shownWords}
        progress={progress}
        tips={tips}
        onEdit={openEdit}
        onChangeStatus={changeWordStatus}
      />
      {shownWords === displayedWords && displayedWords.length < filtered.length && (
        <div className="load-more-words">
          <small>
            Showing {displayedWords.length} of {filtered.length}
          </small>
          <Button
            variant="outline"
            onClick={() =>
              setVisibleWordCount((count) => count + WORD_BANK_BATCH)
            }
          >
            Show more
          </Button>
        </div>
      )}
    </section>
  ));
}
