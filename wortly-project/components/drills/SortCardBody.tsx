// Sort new words: the top card's body, swipe tags and the Skip / Add to learning footer (moved verbatim from app/page.tsx).
import { useContext } from "react";
import { SortWordBody } from "@/components/word/SortWordBody";
import { SessionFooter } from "@/components/session/SessionFooter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { VocabWord } from "@/app/word-data";
import { LocaleContext, localizeNode } from "@/lib/localize";

export type SortCardBodyProps = {
  question: VocabWord;
  questionTip: string;
  speak: (w: VocabWord) => void;
  flyCard: (dir: "right" | "left", card?: HTMLElement | null | undefined) => void;
};

export function SortCardBody({ question, questionTip, speak, flyCard }: SortCardBodyProps) {
  const locale = useContext(LocaleContext);
  return localizeNode((
    <>
      <span className="swipe-tag swipe-tag-add" aria-hidden="true">Add to learning</span>
      <span className="swipe-tag swipe-tag-skip" aria-hidden="true">Skip</span>
      <SortWordBody word={question} tip={questionTip} onSpeak={() => speak(question)} />
      <SessionFooter>
      <div className="card-actions sort-actions">
        <Button variant="outline" onClick={() => flyCard("left")}>
          <ArrowLeft size={16} />
          Skip
        </Button>
        <Button onClick={() => flyCard("right")}>
          Add to learning
          <ArrowRight size={16} />
        </Button>
      </div>
      </SessionFooter>
    </>
  ), locale);
}
