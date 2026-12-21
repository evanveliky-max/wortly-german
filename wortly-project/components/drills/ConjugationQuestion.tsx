// Conjugation drill: the six present-tense forms with Check (moved verbatim from app/page.tsx).
import { useContext, type Dispatch, type SetStateAction } from "react";
import { matchesConjugation } from "@/lib/answers";
import { Lightbulb } from "lucide-react";
import { SessionFooter } from "@/components/session/SessionFooter";
import { Button } from "@/components/ui/button";
import type { VocabWord, ConjugationPerson } from "@/app/word-data";
import { LocaleContext, localizeNode } from "@/lib/localize";

export type ConjugationQuestionProps = {
  question: VocabWord;
  conjugationRows: (readonly [ConjugationPerson, string])[];
  conjugationAnswers: Partial<Record<ConjugationPerson, string>>;
  checked: boolean;
  setConjugationAnswers: Dispatch<SetStateAction<Partial<Record<ConjugationPerson, string>>>>;
  conjugationReady: boolean;
  check: () => void;
  questionHint: string;
  skip: () => void;
};

export function ConjugationQuestion({ question, conjugationRows, conjugationAnswers, checked, setConjugationAnswers, conjugationReady, check, questionHint, skip }: ConjugationQuestionProps) {
  const locale = useContext(LocaleContext);
  return localizeNode((
    <>
      <span className="eyebrow">Conjugate in the present tense</span>
      <h1>{question.german}</h1>
      <p className="instruction">
        {question.meaning} · Type the correct form for each pronoun.
      </p>
      <div className="conjugation-practice">
        {conjugationRows.map(([person, expected]) => {
          const answer = conjugationAnswers[person] || "";
          const correct = matchesConjugation(answer, expected);
          return (
            <label
              className={`answer-input conjugation-answer ${checked ? (correct ? "right" : "wrong") : ""}`}
              key={person}
            >
              <span>{person}</span>
              <input
                disabled={checked}
                value={answer}
                onChange={(e) =>
                  setConjugationAnswers((answers) => ({
                    ...answers,
                    [person]: e.target.value,
                  }))
                }
                onKeyDown={(e) =>
                  e.key === "Enter" && conjugationReady && check()
                }
                placeholder="Type the form"
                autoComplete="off"
              />
              {checked && <b>{correct ? "✓" : "×"}</b>}
            </label>
          );
        })}
      </div>
      {checked && conjugationRows.some(([person, expected]) =>
        !matchesConjugation(conjugationAnswers[person] || "", expected),
      ) && (
        <p className="correction">
          Correct: {conjugationRows.filter(([person, expected]) =>
            !matchesConjugation(conjugationAnswers[person] || "", expected),
          ).map(([person, expected]) => `${person} ${expected}`).join(" · ")}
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
            disabled={!conjugationReady}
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
