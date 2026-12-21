// The question body of each drill, picked from the drill registry (lib/drills). Each entry maps the shared
// contract (DrillQuestionProps) onto the component's own narrow props. Plain render functions, not
// components: React sees the same element types in the same place as before, so DOM reuse is unchanged.
import type { ReactElement } from "react";
import type { VocabWord } from "@/app/word-data";
import type { Drill } from "@/app/types";
import type { CurrentQuestion } from "@/lib/current-question";
import type { useAnswerForm } from "@/hooks/use-answer-form";
import { MeaningQuestion } from "@/components/drills/MeaningQuestion";
import { RecallQuestion } from "@/components/drills/RecallQuestion";
import { FormsQuestion } from "@/components/drills/FormsQuestion";
import { ConjugationQuestion } from "@/components/drills/ConjugationQuestion";
import { PastQuestion } from "@/components/drills/PastQuestion";
import { SeparableQuestion } from "@/components/drills/SeparableQuestion";

export type DrillQuestionProps = {
  question: VocabWord;
  q: CurrentQuestion;
  answers: ReturnType<typeof useAnswerForm>;
  checked: boolean;
  check: () => void;
  skip: () => void;
  speak: (w: VocabWord) => void;
};

export const QUESTION_VIEWS: Record<Drill, (p: DrillQuestionProps) => ReactElement> = {
  meaning: ({ question, q, answers: a, checked, check, skip, speak }) => (
    <MeaningQuestion question={question} speak={speak} checked={checked} meaning={a.meaning} setMeaning={a.setMeaning} check={check} questionHint={q.questionHint} skip={skip} />
  ),
  recall: ({ question, q, answers: a, checked, check, skip }) => (
    <RecallQuestion question={question} isNoun={q.isNoun} shakeId={a.shakeId} shaking={a.shaking} article={a.article} setArticle={a.setArticle} checked={checked} recall={a.recall} setRecall={a.setRecall} check={check} questionHint={q.questionHint} skip={skip} />
  ),
  // canShow() guarantees the prompt and the past forms for these two.
  separable: ({ question, q, answers: a, checked, check, skip }) => (
    <SeparableQuestion question={question} separablePrompt={q.separablePrompt!} checked={checked} separableVerb={a.separableVerb} setSeparableVerb={a.setSeparableVerb} separableReady={q.separableReady} check={check} separablePrefix={a.separablePrefix} setSeparablePrefix={a.setSeparablePrefix} questionHint={q.questionHint} skip={skip} />
  ),
  past: ({ question, q, answers: a, checked, check, skip }) => (
    <PastQuestion past={q.past!} question={question} checked={checked} pastAuxiliary={a.pastAuxiliary} setPastAuxiliary={a.setPastAuxiliary} pastParticiple={a.pastParticiple} setPastParticiple={a.setPastParticiple} pastReady={q.pastReady} check={check} pastRows={q.pastRows} pastAnswers={a.pastAnswers} setPastAnswers={a.setPastAnswers} questionHint={q.questionHint} skip={skip} />
  ),
  conjugation: ({ question, q, answers: a, checked, check, skip }) => (
    <ConjugationQuestion question={question} conjugationRows={q.conjugationRows} conjugationAnswers={a.conjugationAnswers} checked={checked} setConjugationAnswers={a.setConjugationAnswers} conjugationReady={q.conjugationReady} check={check} questionHint={q.questionHint} skip={skip} />
  ),
  forms: ({ question, q, answers: a, checked, check, skip }) => (
    <FormsQuestion question={question} shakeId={a.shakeId} shaking={a.shaking} article={a.article} setArticle={a.setArticle} checked={checked} plural={a.plural} setPlural={a.setPlural} check={check} questionHint={q.questionHint} skip={skip} />
  ),
};
