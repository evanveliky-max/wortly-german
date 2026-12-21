// Past tense drill: Perfekt (haben/sein + participle) or Präteritum forms, with Check (moved verbatim from app/page.tsx).
import { useContext, type Dispatch, type SetStateAction } from "react";
import { matchesConjugation } from "@/lib/answers";
import { Lightbulb } from "lucide-react";
import { SessionFooter } from "@/components/session/SessionFooter";
import { Button } from "@/components/ui/button";
import type { PastForm } from "@/app/verb-forms";
import type { VocabWord, ConjugationPerson } from "@/app/word-data";
import { LocaleContext, localizeNode } from "@/lib/localize";

export type PastQuestionProps = {
  past: PastForm;
  question: VocabWord;
  checked: boolean;
  pastAuxiliary: "" | "haben" | "sein";
  setPastAuxiliary: Dispatch<SetStateAction<"" | "haben" | "sein">>;
  pastParticiple: string;
  setPastParticiple: Dispatch<SetStateAction<string>>;
  pastReady: boolean;
  check: () => void;
  pastRows: (readonly [ConjugationPerson, string])[];
  pastAnswers: Partial<Record<ConjugationPerson, string>>;
  setPastAnswers: Dispatch<SetStateAction<Partial<Record<ConjugationPerson, string>>>>;
  questionHint: string;
  skip: () => void;
};

export function PastQuestion({ past, question, checked, pastAuxiliary, setPastAuxiliary, pastParticiple, setPastParticiple, pastReady, check, pastRows, pastAnswers, setPastAnswers, questionHint, skip }: PastQuestionProps) {
  const locale = useContext(LocaleContext);
  return localizeNode((
    <>
      <span className="eyebrow">{past.kind === "perfekt" ? "Talk about the past · Perfekt" : "Past of sein / haben"}</span>
      <h1>{question.german}</h1>
      <p className="instruction">
        {past.kind === "perfekt"
          ? `${question.meaning} · Build the past form (for example: ich habe gemacht).`
          : `Type the past form for each pronoun.`}
      </p>
      {past.kind === "perfekt" ? (
        <div className="past-practice">
          <fieldset className="past-helper">
            <legend>1 · Helping verb</legend>
            {(["haben", "sein"] as const).map((choice) => (
              <button
                key={choice}
                type="button"
                disabled={checked}
                aria-pressed={pastAuxiliary === choice}
                className={`${pastAuxiliary === choice ? "picked" : ""} ${checked && choice === past.auxiliary ? "right" : ""} ${checked && pastAuxiliary === choice && choice !== past.auxiliary ? "wrong" : ""}`}
                onClick={() => setPastAuxiliary(choice)}
              >{choice}</button>
            ))}
          </fieldset>
          <label className={`answer-input ${checked ? (matchesConjugation(pastParticiple, past.participle) ? "right" : "wrong") : ""}`}>
            <span>2 · Past participle (Partizip II)</span>
            <input
              value={pastParticiple}
              disabled={checked}
              onChange={(e) => setPastParticiple(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && pastReady && check()}
              placeholder="Type the form"
              autoComplete="off"
            />
          </label>
          {checked && (
            <p className="past-solution">Past form: <b>ich {past.auxiliary === "haben" ? "habe" : "bin"} {past.participle}</b></p>
          )}
        </div>
      ) : (
        <>
          <div className="conjugation-practice">
            {pastRows.map(([person, expected]) => {
              const answer = pastAnswers[person] || "";
              const correct = matchesConjugation(answer, expected);
              return (
                <label key={person} className={`answer-input conjugation-answer ${checked ? (correct ? "right" : "wrong") : ""}`}>
                  <span>{person}</span>
                  <input
                    disabled={checked}
                    value={answer}
                    onChange={(e) => setPastAnswers((answers) => ({ ...answers, [person]: e.target.value }))}
                    onKeyDown={(e) => e.key === "Enter" && pastReady && check()}
                    placeholder="Type the form"
                    autoComplete="off"
                  />
                  {checked && <b>{correct ? "✓" : "×"}</b>}
                </label>
              );
            })}
          </div>
          {checked && (
            <p className="past-solution">Past forms: <b>{pastRows.map(([person, expected]) => `${person} ${expected}`).join(" · ")}</b></p>
          )}
        </>
      )}
      {!checked && questionHint && (
        <p className="hint-box">
          <Lightbulb size={14} />
          <span><b>Hint</b> {questionHint}</span>
        </p>
      )}
      {!checked ? (
        <SessionFooter><div className="practice-answer-actions">
          <Button className="primary-action" disabled={!pastReady} onClick={check}>
            Check
          </Button>
          <button type="button" className="skip-link" onClick={skip}>Skip word</button>
        </div></SessionFooter>
      ) : null}
    </>
  ), locale);
}
