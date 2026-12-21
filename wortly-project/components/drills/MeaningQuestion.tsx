// Meaning drill: German to English, with Check (moved verbatim from app/page.tsx).
import { useContext, type Dispatch, type SetStateAction } from "react";
import { WordTitle } from "@/components/word/WordTitle";
import { matchesMeaning } from "@/lib/answers";
import { meaningAnswer, ukMeaningAnswer, meaningAnswerText } from "@/lib/meanings";
import { Lightbulb } from "lucide-react";
import { SessionFooter } from "@/components/session/SessionFooter";
import { Button } from "@/components/ui/button";
import type { VocabWord } from "@/app/word-data";
import { LocaleContext, localizeNode } from "@/lib/localize";

export type MeaningQuestionProps = {
  question: VocabWord;
  speak: (w: VocabWord) => void;
  checked: boolean;
  meaning: string;
  setMeaning: Dispatch<SetStateAction<string>>;
  check: () => void;
  questionHint: string;
  skip: () => void;
};

export function MeaningQuestion({ question, speak, checked, meaning, setMeaning, check, questionHint, skip }: MeaningQuestionProps) {
  const locale = useContext(LocaleContext);
  return localizeNode((
    <>
      <span className="eyebrow">Choose the meaning</span>
      <WordTitle word={question} onSpeak={() => speak(question)} />
      <label
        className={`answer-input ${checked ? (matchesMeaning(meaning, meaningAnswer(question), locale === "uk" ? ukMeaningAnswer(question) : "") ? "right" : "wrong") : ""}`}
      >
        <span>{locale === "uk" ? "Значення українською" : "English meaning"}</span>
        <input
          disabled={checked}
          value={meaning}
          onChange={(e) => setMeaning(e.target.value)}
          onKeyDown={(e) =>
            e.key === "Enter" && meaning && check()
          }
          placeholder="Type the meaning"
          autoComplete="off"
        />
      </label>
      {checked &&
        !matchesMeaning(meaning, meaningAnswer(question), locale === "uk" ? ukMeaningAnswer(question) : "") && (
          <p className="correction">
            {locale === "uk" ? "Правильна відповідь:" : "Correct:"} <b>{meaningAnswerText(question, locale)}</b>
          </p>
      )}
      {!checked && questionHint && (
        <p className="hint-box">
          <Lightbulb size={14} />
          <span><b>Hint</b> {questionHint}</span>
        </p>
      )}
      {!checked ? (
        <SessionFooter><div className="practice-answer-actions">
          <Button
            className="primary-action"
            disabled={!meaning}
            onClick={check}
          >
            Check meaning
          </Button>
          <button type="button" className="skip-link" onClick={skip}>Skip word</button>
        </div></SessionFooter>
      ) : null}
    </>
  ), locale);
}
