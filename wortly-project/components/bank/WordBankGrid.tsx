// Grid of Word bank cards (moved from app/page.tsx).
import { memo } from "react";
import { VocabWord } from "@/app/word-data";
import { ProgressMap, ProgressItem, Status } from "@/app/types";
import { WordBankCard } from "@/components/bank/WordBankCard";

export const WordBankGrid = memo(function WordBankGrid({
  words,
  progress,
  tips,
  onEdit,
  onChangeStatus,
}: {
  words: VocabWord[];
  progress: ProgressMap;
  tips: Record<string, string>;
  onEdit: (word: VocabWord, itemProgress?: ProgressItem, personalTip?: string) => void;
  onChangeStatus: (word: VocabWord, status: Status) => void;
}) {
  return (
    <div className="word-grid">
      {words.map((word) => (
        <WordBankCard
          key={word.id}
          word={word}
          itemProgress={progress[word.id]}
          personalTip={tips[word.id]}
          onEdit={onEdit}
          onChangeStatus={onChangeStatus}
        />
      ))}
    </div>
  );
});
