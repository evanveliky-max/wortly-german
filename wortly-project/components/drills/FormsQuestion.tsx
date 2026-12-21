// Noun forms drill: article and plural fields with Check (moved verbatim from app/page.tsx).
import { useContext, type Dispatch, type SetStateAction } from "react";
import { ArticlePicker } from "@/components/word/ArticlePicker";
import { matchesPlural } from "@/lib/answers";
import { Lightbulb } from "lucide-react";
import { SessionFooter } from "@/components/session/SessionFooter";
import { Button } from "@/components/ui/button";
import type { VocabWord, Article } from "@/app/word-data";
import { LocaleContext, localizeNode } from "@/lib/localize";

export type FormsQuestionProps = {
  question: VocabWord;
  shakeId: number;
  shaking: boolean;
  article: "" | Article;
  setArticle: Dispatch<SetStateAction<"" | Article>>;
  checked: boolean;
  plural: string;
  setPlural: Dispatch<SetStateAction<string>>;
  check: () => void;
  questionHint: string;
  skip: () => void;
};

export function FormsQuestion({ question, shakeId, shaking, article, setArticle, checked, plural, setPlural, check, questionHint, skip }: FormsQuestionProps) {
  const locale = useContext(LocaleContext);
  return localizeNode((
    <>
      <span className="eyebrow">Build the complete noun</span>
      <h1>{question.german}</h1>
      <p>{question.meaning}</p>
      <h3>1 · Singular article</h3>
      <ArticlePicker
        key={shakeId}
        shake={shaking}
        value={article}
        set={setArticle}
        checked={checked}
        answer={question.article!}
      />
      <h3>2 · Plural form</h3>
      <label
        className={`answer-input ${checked ? (matchesPlural(plural, question) ? "right" : "wrong") : ""}`}
      >
        <span>Plural</span>
        <input
          disabled={checked}
          value={plural}
          onChange={(e) => setPlural(e.target.value)}
          onKeyDown={(e) =>
            e.key === "Enter" && plural && check()
          }
          placeholder="Type the plural form"
          autoComplete="off"
        />
      </label>
      {checked &&
        !matchesPlural(plural, question) && (
          <p className="correction">
            Correct: <b>{question.plural}</b>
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
            disabled={!plural}
            onClick={check}
          >
            Check
          </Button>
          <button type="button" className="skip-link" onClick={skip}>Skip word</button>
        </div></SessionFooter>
      ) : null}
    </>
  ), locale);
}
