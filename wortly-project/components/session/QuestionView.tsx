// The current question: session header, then the card deck. The top card holds the Sort body, the
// result after Check or the drill's question; in Sort new words the next two cards wait underneath (moved verbatim from app/page.tsx).
import { useContext, type Dispatch, type SetStateAction } from "react";
import { SessionHeader } from "@/components/session/SessionHeader";
import { WordStats } from "@/components/word/WordStats";
import { SortCardBody } from "@/components/drills/SortCardBody";
import { Result } from "@/components/session/Result";
import { Drill, type Mode, type ProgressMap } from "@/app/types";
import { MeaningQuestion } from "@/components/drills/MeaningQuestion";
import { RecallQuestion } from "@/components/drills/RecallQuestion";
import { SeparableQuestion } from "@/components/drills/SeparableQuestion";
import { PastQuestion } from "@/components/drills/PastQuestion";
import { ConjugationQuestion } from "@/components/drills/ConjugationQuestion";
import { FormsQuestion } from "@/components/drills/FormsQuestion";
import { SortWordBody } from "@/components/word/SortWordBody";
import { memoryTip } from "@/lib/tips";
import type { VocabWord } from "@/app/word-data";
import { LocaleContext, localizeNode } from "@/lib/localize";
import type { CurrentQuestion } from "@/lib/current-question";
import type { CheckedOutcome } from "@/lib/checked-outcome";
import type { useMascotState } from "@/hooks/use-mascot";
import type { sessionRounds } from "@/lib/rounds";
import type { useAnswerForm } from "@/hooks/use-answer-form";

export type SwipeDeck = {
  swipeDemoFor: string | null;
  swipeHandlers: { onPointerDown: (e: React.PointerEvent<HTMLElement>) => void; onPointerMove: (e: React.PointerEvent<HTMLElement>) => void; onPointerUp: (e: React.PointerEvent<HTMLElement>) => void; onPointerCancel: (e: React.PointerEvent<HTMLElement>) => void; };
  setSwipeDemoFor: Dispatch<SetStateAction<string | null>>;
  flyCard: (dir: "right" | "left", card?: HTMLElement | null | undefined) => void;
};

export type QuestionActions = {
  moveCurrentWordTo: (nextStatus: "learning" | "needs" | "known") => void;
  resetSession: () => void;
  keepFocusDown: (e: React.MouseEvent) => void;
  keepFieldFocus: (e: React.MouseEvent) => void;
  speak: (w: VocabWord) => void;
  advance: (keepKnown?: boolean | undefined, markKnown?: boolean | undefined, moveToPractice?: boolean | undefined) => void;
  skip: () => void;
  check: () => void;
};

export type QuestionViewProps = {
  actions: QuestionActions;
  outcome: CheckedOutcome;
  swipe: SwipeDeck;
  answers: ReturnType<typeof useAnswerForm>;
  q: CurrentQuestion;
  mascot: ReturnType<typeof useMascotState>;
  rounds: ReturnType<typeof sessionRounds>;
  sessionOpen: boolean;
  setSessionOpen: Dispatch<SetStateAction<boolean>>;
  mode: Mode;
  animations: boolean;
  progress: ProgressMap;
  tips: Record<string, string>;
};

export function QuestionView({ actions, outcome, swipe, answers, q, mascot, rounds, sessionOpen, setSessionOpen, mode, animations, progress, tips }: QuestionViewProps) {
  const { moveCurrentWordTo, resetSession, keepFocusDown, keepFieldFocus, speak, advance, skip, check } = actions;
  const { checked, result, checkedAnswers, checkedRows, checkedArticle, canMarkQuestionKnown } = outcome;
  const { swipeDemoFor, swipeHandlers, setSwipeDemoFor, flyCard } = swipe;
  const { meaning, setMeaning, shakeId, shaking, article, setArticle, recall, setRecall, separableVerb, setSeparableVerb, separablePrefix, setSeparablePrefix, pastAuxiliary, setPastAuxiliary, pastParticiple, setPastParticiple, pastAnswers, setPastAnswers, conjugationAnswers, setConjugationAnswers, plural, setPlural } = answers;
  const { resolved, questionStatus, question, questionTip, separablePrompt, questionHint, isNoun, separableReady, past, pastReady, pastRows, conjugationRows, conjugationReady, nextQuestion, afterNextQuestion } = q;
  const locale = useContext(LocaleContext);
  return localizeNode((
    <>
    <SessionHeader mascot={mascot} rounds={rounds} sessionOpen={sessionOpen} setSessionOpen={setSessionOpen} mode={mode} animations={animations} resolved={resolved} questionStatus={questionStatus} moveCurrentWordTo={moveCurrentWordTo} resetSession={resetSession} />
    <div className={resolved === "learn" ? "sort-deck" : "deck-plain"}>
    <div
      className={`practice-card${resolved === "learn" ? " swipeable" : ""}${resolved === "learn" && swipeDemoFor === question.id ? " swipe-demo" : ""}`}
      key={`${question.id}:${resolved}`}
      onMouseDown={keepFocusDown}
      onClick={keepFieldFocus}
      {...(resolved === "learn" ? swipeHandlers : {})}
      onAnimationEnd={(e) => {
        if (e.animationName === "swipe-demo") setSwipeDemoFor(null);
      }}
    >
      <WordStats progress={progress[question.id]} />
      <div className="session-spacer" aria-hidden="true" />
      {resolved === "learn" ? (
        <SortCardBody question={question} questionTip={questionTip} speak={speak} flyCard={flyCard} />
      ) : checked && result ? (
        // After Check the question is replaced by the result: one word card, then the buttons.
        <Result
          word={question}
          result={result}
          drill={resolved as Drill}
          answers={checkedAnswers}
          rows={checkedRows}
          pickedArticle={checkedArticle}
          separableSentence={resolved === "separable" && separablePrompt
            ? `${separablePrompt.before} ${separablePrompt.verb} ${separablePrompt.middle} ${separablePrompt.prefix}.`
            : undefined}
          onSpeak={() => speak(question)}
          keep={mode === "refresh" && resolved !== "separable" && resolved !== "past"}
          status={questionStatus}
          canMarkKnown={canMarkQuestionKnown}
          onNext={(moveToPractice) => advance(false, false, moveToPractice)}
          onKeep={() => advance(true)}
          onSkip={skip}
          onMarkKnown={() => advance(false, true)}
        />
      ) : resolved === "meaning" ? (
        <MeaningQuestion question={question} speak={speak} checked={checked} meaning={meaning} setMeaning={setMeaning} check={check} questionHint={questionHint} skip={skip} />
      ) : resolved === "recall" ? (
        <RecallQuestion question={question} isNoun={isNoun} shakeId={shakeId} shaking={shaking} article={article} setArticle={setArticle} checked={checked} recall={recall} setRecall={setRecall} check={check} questionHint={questionHint} skip={skip} />
      ) : resolved === "separable" && separablePrompt ? (
        <SeparableQuestion question={question} separablePrompt={separablePrompt} checked={checked} separableVerb={separableVerb} setSeparableVerb={setSeparableVerb} separableReady={separableReady} check={check} separablePrefix={separablePrefix} setSeparablePrefix={setSeparablePrefix} questionHint={questionHint} skip={skip} />
      ) : resolved === "past" && past ? (
        <PastQuestion past={past} question={question} checked={checked} pastAuxiliary={pastAuxiliary} setPastAuxiliary={setPastAuxiliary} pastParticiple={pastParticiple} setPastParticiple={setPastParticiple} pastReady={pastReady} check={check} pastRows={pastRows} pastAnswers={pastAnswers} setPastAnswers={setPastAnswers} questionHint={questionHint} skip={skip} />
      ) : resolved === "conjugation" ? (
        <ConjugationQuestion question={question} conjugationRows={conjugationRows} conjugationAnswers={conjugationAnswers} checked={checked} setConjugationAnswers={setConjugationAnswers} conjugationReady={conjugationReady} check={check} questionHint={questionHint} skip={skip} />
      ) : (
        <FormsQuestion question={question} shakeId={shakeId} shaking={shaking} article={article} setArticle={setArticle} checked={checked} plural={plural} setPlural={setPlural} check={check} questionHint={questionHint} skip={skip} />
      )}
    </div>
    {/* Cards under the top one come after it in the DOM, so ".session-window .practice-card" still finds the top card first. */}
    {resolved === "learn" && nextQuestion && (
      <div className="practice-card deck-card deck-next" key={`next:${nextQuestion.id}`} aria-hidden="true" inert>
        <SortWordBody word={nextQuestion} tip={memoryTip(nextQuestion, tips)} onSpeak={() => {}} />
      </div>
    )}
    {resolved === "learn" && afterNextQuestion && (
      <div className="practice-card deck-card deck-third" key={`third:${afterNextQuestion.id}`} aria-hidden="true" inert />
    )}
    </div>
    </>
  ), locale);
}
