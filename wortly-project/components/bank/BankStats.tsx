// Word bank: the learning stats of the chosen category (moved verbatim from app/page.tsx).
import { useContext, type Dispatch, type SetStateAction } from "react";
import { Button } from "@/components/ui/button";
import { Clock3 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import type { VocabWord } from "@/app/word-data";
import type { Status } from "@/app/types";
import { LocaleContext, localizeNode } from "@/lib/localize";

export type BankStatsProps = {
  topic: string;
  bankLearningStats: { answers: number; accuracy: number; studied: number; };
  topicWords: VocabWord[];
  setTab: Dispatch<SetStateAction<string>>;
  bankCounts: Record<Status, number>;
};

export function BankStats({ topic, bankLearningStats, topicWords, setTab, bankCounts }: BankStatsProps) {
  const locale = useContext(LocaleContext);
  return localizeNode((
    <section className="bank-stats" data-tour="bank-stats" aria-label={`${topic} learning stats`}>
      <div className="bank-stats-head">
        <div>
          <span className="eyebrow">Your progress</span>
          <strong>
            {topic === "All words" ? "Overall learning stats" : `${topic} stats`}
          </strong>
        </div>
        <div className="bank-stats-actions">
          <span>{bankLearningStats.studied} / {topicWords.length} studied</span>
          <Button variant="outline" onClick={() => setTab("history")}>
            <Clock3 size={16} /> View history
          </Button>
        </div>
      </div>
      <Progress
        value={
          topicWords.length
            ? (bankLearningStats.studied / topicWords.length) * 100
            : 0
        }
      />
      <div className="bank-stat-grid">
        <div className="status-known">
          <strong>{bankCounts.known}</strong>
          <span>Known</span>
        </div>
        <div className="status-learning">
          <strong>{bankCounts.learning}</strong>
          <span>Learning</span>
        </div>
        <div className="status-needs">
          <strong>{bankCounts.needs}</strong>
          <span>Needs practice</span>
        </div>
        <div className="status-new">
          <strong>{bankCounts.new}</strong>
          <span>New</span>
        </div>
        <div>
          <strong>{bankLearningStats.answers}</strong>
          <span>Answers</span>
        </div>
        <div>
          <strong>{bankLearningStats.accuracy}%</strong>
          <span>Accuracy</span>
        </div>
      </div>
    </section>
  ), locale);
}
