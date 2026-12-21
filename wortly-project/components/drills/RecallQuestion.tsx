// Recall drill: English to German (with article for nouns), hint, Check (moved verbatim from app/page.tsx).
import { useContext, type Dispatch, type SetStateAction } from "react";
import { ArticlePicker } from "@/components/word/ArticlePicker";
import { matchesGerman } from "@/lib/answers";
import { germanAnswerText } from "@/lib/words";
import { Lightbulb } from "lucide-react";
import { SessionFooter } from "@/components/session/SessionFooter";
import { Button } from "@/components/ui/button";
import type { VocabWord, Article } from "@/app/word-data";
import { LocaleContext, localizeNode } from "@/lib/localize";

export type RecallQuestionProps = {
  question: VocabWord;
  isNoun: boolean;
  shakeId: number;
  shaking: boolean;
  article: "" | Article;
  setArticle: Dispatch<SetStateAction<"" | Article>>;
  checked: boolean;
  recall: string;
  setRecall: Dispatch<SetStateAction<string>>;
  check: () => void;
  questionHint: string;
  skip: () => void;
};

export function RecallQuestion({ question, isNoun, shakeId, shaking, article, setArticle, checked, recall, setRecall, check, questionHint, skip }: RecallQuestionProps) {
  const locale = useContext(LocaleContext);
  return localizeNode((
    <>
      <span className="eyebrow">Recall from English</span>
      <h1>{question.meaning}</h1>
      <p className="instruction">
        {isNoun
          ? "Choose the article and type the noun."
          : ["verb", "adjective", "adverb", "modal verb"].includes(question.kind)
            ? `Type the German ${question.kind}.`
            : "Type the German word or phrase."}
      </p>
      {isNoun && (
        <ArticlePicker
          key={shakeId}
          shake={shaking}
          value={article}
          set={setArticle}
          checked={checked}
          answer={question.article!}
        />
      )}
      <label className="answer-input">
        <span>German</span>
        <input
          disabled={checked}
          value={recall}
          onChange={(e) => setRecall(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && check()}
          placeholder="Type your answer"
        />
      </label>
      {checked && !matchesGerman(recall, question) && (
        <p className="correction">
          Correct: <b>{germanAnswerText(question)}</b>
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
            disabled={!recall}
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
