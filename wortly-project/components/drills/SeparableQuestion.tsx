// Separable verbs drill: complete a short sentence (verb and prefix), with Check (moved verbatim from app/page.tsx).
import { useContext, type Dispatch, type SetStateAction } from "react";
import { matchesConjugation } from "@/lib/answers";
import { Lightbulb } from "lucide-react";
import { SessionFooter } from "@/components/session/SessionFooter";
import { Button } from "@/components/ui/button";
import type { VocabWord } from "@/app/word-data";
import type { SeparablePrompt } from "@/app/separable-prompts";
import { LocaleContext, localizeNode } from "@/lib/localize";

export type SeparableQuestionProps = {
  question: VocabWord;
  separablePrompt: SeparablePrompt;
  checked: boolean;
  separableVerb: string;
  setSeparableVerb: Dispatch<SetStateAction<string>>;
  separableReady: boolean;
  check: () => void;
  separablePrefix: string;
  setSeparablePrefix: Dispatch<SetStateAction<string>>;
  questionHint: string;
  skip: () => void;
};

export function SeparableQuestion({ question, separablePrompt, checked, separableVerb, setSeparableVerb, separableReady, check, separablePrefix, setSeparablePrefix, questionHint, skip }: SeparableQuestionProps) {
  const locale = useContext(LocaleContext);
  return localizeNode((
    <>
      <span className="eyebrow">Separable verbs · present tense</span>
      <h1>{question.german}</h1>
      <p className="instruction">
        {question.meaning} · Put the verb form second and its prefix at the end.
      </p>
      <div className="separable-sentence">
        <span>{separablePrompt.before}</span>
        <label className={`answer-input separable-blank ${checked ? (matchesConjugation(separableVerb, separablePrompt.verb) ? "right" : "wrong") : ""}`}>
          <span>Verb form</span>
          <input
            disabled={checked}
            value={separableVerb}
            onChange={(e) => setSeparableVerb(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && separableReady && check()}
            placeholder="verb"
            autoComplete="off"
          />
        </label>
        <span>{separablePrompt.middle}</span>
        <label className={`answer-input separable-blank ${checked ? (matchesConjugation(separablePrefix, separablePrompt.prefix) ? "right" : "wrong") : ""}`}>
          <span>Prefix</span>
          <input
            disabled={checked}
            value={separablePrefix}
            onChange={(e) => setSeparablePrefix(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && separableReady && check()}
            placeholder="prefix"
            autoComplete="off"
          />
        </label>
        <span>.</span>
      </div>
      {checked && (
        <p className="separable-solution">
          Full sentence: <b>{separablePrompt.before} {separablePrompt.verb} {separablePrompt.middle} {separablePrompt.prefix}.</b>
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
          <Button className="primary-action" disabled={!separableReady} onClick={check}>
            Check
          </Button>
          <button type="button" className="skip-link" onClick={skip}>Skip word</button>
        </div></SessionFooter>
      ) : null}
    </>
  ), locale);
}
