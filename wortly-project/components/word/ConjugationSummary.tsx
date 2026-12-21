// Present-tense conjugation table of a verb (moved from app/page.tsx).
import { VocabWord, CONJUGATION_PERSONS } from "@/app/word-data";
import { useContext } from "react";
import { LocaleContext, localizeNode } from "@/lib/localize";
import { hasConjugation } from "@/lib/words";
import { Button } from "@/components/ui/button";
import { playWord } from "@/lib/speech";
import { Volume2 } from "lucide-react";

export function ConjugationSummary({
  word,
  compact = false,
}: {
  word: VocabWord;
  compact?: boolean;
}) {
  const locale = useContext(LocaleContext);
  if (!hasConjugation(word)) return null;
  return localizeNode((
    <div className={`conjugation-summary${compact ? " conjugation-summary-compact" : ""}`}>
      <div className="conjugation-summary-head">
        <span>Present tense</span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="conjugation-speech-button"
          aria-label={`Pronounce ${word.german}`}
          title="Pronounce infinitive"
          onClick={() => playWord(word)}
        >
          <Volume2 size={15} />
        </Button>
      </div>
      <div className="conjugation-summary-grid">
        {CONJUGATION_PERSONS.map((person) => (
          <span key={person}>
            <small>{person}</small>
            <b>{word.conjugation![person]}</b>
          </span>
        ))}
      </div>
    </div>
  ), locale);
}
