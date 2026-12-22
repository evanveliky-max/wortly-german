// Body of a Sort new words card: word, meaning, forms, example, tip (moved from app/page.tsx).
import { VocabWord } from "@/app/word-data";
import { useContext } from "react";
import { LocaleContext, localizeNode } from "@/lib/localize";
import { WordPicture } from "@/components/word-picture";
import { WordTitle } from "@/components/word/WordTitle";
import { meaningForLocale } from "@/lib/meanings";
import { pluralText, hasPlural, hasConjugation } from "@/lib/words";
import { PluralSpeechButton } from "@/components/word/PluralSpeechButton";
import { ConjugationSummary } from "@/components/word/ConjugationSummary";
import { Lightbulb } from "lucide-react";

// Content of a Sort new words card; also drawn on the next card waiting underneath (inert there).
export function SortWordBody({ word, tip, onSpeak }: { word: VocabWord; tip: string; onSpeak?: () => void }) {
  const locale = useContext(LocaleContext);
  return localizeNode((
    <div className="sort-card">
      <span className="eyebrow">New word</span>
      <WordPicture wordId={word.id} size="lg" />
      <WordTitle word={word} onSpeak={onSpeak} />
      <p className="sort-meaning">{meaningForLocale(word.meaning, locale)}</p>
      {word.kind === "noun" && (
        <div className="plural-with-audio">
          <p>
            Plural: <b>{pluralText(word)}</b>
          </p>
          {hasPlural(word) && <PluralSpeechButton word={word} />}
        </div>
      )}
      {hasConjugation(word) && <ConjugationSummary word={word} />}
      {word.example && <blockquote>{word.example}</blockquote>}
      {tip && (
        <p className="reveal-tip">
          <Lightbulb size={14} />
          <span>{tip}</span>
        </p>
      )}
    </div>
  ), locale);
}
