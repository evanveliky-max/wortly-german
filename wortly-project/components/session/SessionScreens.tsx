// What the trainer shows: the Ready card, a round break, the question, or the end of the list
// (Refresh complete, Session complete, Done card, nothing to practice). One component, so React
// reuses the same DOM between these screens as before the move (moved verbatim from app/page.tsx).
import { type Dispatch, type ReactNode, type SetStateAction } from "react";
import { SessionFooterContext } from "@/components/session/SessionFooter";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Play, ArrowRight, Check, RefreshCw, BookOpen } from "lucide-react";
import { Char, Confetti } from "@/components/pixel-fx";
import { SortCounts } from "@/components/stats/SortCounts";
import { SessionSummary } from "@/components/stats/SessionSummary";
import { WordOffers, type SessionOffers } from "@/components/session/WordOffers";
import { EMPTY_SESSION_SCORE } from "@/app/config";
import { QuestionView, type QuestionActions, type SwipeDeck } from "@/components/session/QuestionView";
import type { CheckedOutcome } from "@/lib/checked-outcome";
import type { Mode, SessionScore, ProgressMap } from "@/app/types";
import { useLocalized } from "@/lib/localize";
import { drillOf } from "@/lib/drills";
import type { CurrentQuestion } from "@/lib/current-question";
import type { sessionRounds } from "@/lib/rounds";
import type { useAnswerForm } from "@/hooks/use-answer-form";
import type { useMascotState } from "@/hooks/use-mascot";

export type SessionFlow = {
  resetSession: () => void;
  holdKeyboard: () => void;
  openSession: () => void;
  setRoundAck: Dispatch<SetStateAction<number>>;
  setSessionOpen: Dispatch<SetStateAction<boolean>>;
  restartRefresh: () => void;
  chooseMode: (m: Mode) => void;
};

export type SessionScreensProps = {
  flow: SessionFlow;
  q: CurrentQuestion;
  rounds: ReturnType<typeof sessionRounds>;
  sessionOpen: boolean;
  inlineActions: boolean;
  footerEl: HTMLDivElement | null;
  mode: Mode;
  sortCounts: (from: number, to: number) => { added: number; skipped: number; };
  roundScore: (n: number) => SessionScore | null;
  actions: QuestionActions;
  outcome: CheckedOutcome;
  swipe: SwipeDeck;
  answerForm: ReturnType<typeof useAnswerForm>;
  mascot: ReturnType<typeof useMascotState>;
  animations: boolean;
  progress: ProgressMap;
  tips: Record<string, string>;
  showComplete: boolean;
  /** Words a restarted session would have now: the finished list without the words moved out of it since. */
  nextTotal: number;
  refreshTotal: number;
  sessionScore: SessionScore;
  /** The Category picker and (Smart mix, drills) the Practice list, inside the start card and the other cards outside a session. */
  pickers: ReactNode;
  offers: SessionOffers;
};

export function SessionScreens({ flow, q, rounds, sessionOpen, inlineActions, footerEl, mode, sortCounts, roundScore, actions, outcome, swipe, answerForm, mascot, animations, progress, tips, showComplete, nextTotal, refreshTotal, sessionScore, pickers, offers }: SessionScreensProps) {
  const { resetSession, holdKeyboard, openSession, setRoundAck, setSessionOpen, restartRefresh, chooseMode } = flow;
  const { question, resolved } = q;
  const { sessionTotal, inRounds, roundNumber, roundCount, sessionCompleted, sessionProgress, roundBreak, roundStart, roundTotal } = rounds;
  const localize = useLocalized();
  return localize((
    <SessionFooterContext.Provider value={sessionOpen && !inlineActions ? footerEl : null}>
    {!sessionOpen && question ? (
      <div className="session-start" data-tour="session-start" data-perch-home>
        <span className="eyebrow">Ready</span>
        <h2>
          {{
            learn: "Sort new words",
            refresh: "Refresh known",
            smart: "Smart mix",
            meaning: "Meaning",
            recall: "Recall",
            forms: "Noun forms",
            conjugation: "Conjugation",
            conjugation_irregular: "Conjugation",
            past: "Past tense",
            separable: "Separable verbs",
          }[mode]}
        </h2>
        {pickers}
        <p>{sessionTotal} words</p>
        {inRounds && (
          <small className="round-info">{`Round ${roundNumber} of ${roundCount}`}</small>
        )}
        {sessionCompleted > 0 && (
          <div className="session-start-progress">
            <Progress value={sessionProgress} />
            <small>
              {sessionCompleted} / {sessionTotal}
            </small>
          </div>
        )}
        <Button className="primary-action" onClick={() => {
          // A fresh Sort new words session gets a fresh random order; "Continue" keeps the saved one.
          if (mode === "learn" && sessionCompleted === 0) resetSession();
          holdKeyboard();
          openSession();
        }}>
          <Play size={18} />
          {sessionCompleted > 0 ? "Continue" : "Start session"}
        </Button>
        {sessionCompleted > 0 && (
          <Button variant="ghost" className="session-start-reset" onClick={resetSession}>
            <RefreshCw size={16} />
            Reset session
          </Button>
        )}
      </div>
    ) : question && roundBreak ? (
      <div className="empty-state session-complete round-break">
        <div className="fx win-char"><Char pose="win" px={5} /></div>
        <h2>{`Round ${roundNumber} done`}</h2>
        {mode === "learn" ? (
          <SortCounts {...sortCounts(roundStart, roundStart + roundTotal)} />
        ) : (
          <SessionSummary score={roundScore(roundNumber) ?? EMPTY_SESSION_SCORE} />
        )}
        <WordOffers {...offers} />
        <p>{roundCount - roundNumber === 1 ? "1 round left" : `${roundCount - roundNumber} rounds left`}</p>
        <div className="session-complete-actions">
          <Button onClick={() => { holdKeyboard(); setRoundAck(sessionCompleted); }}>
            Next round
            <ArrowRight size={17} />
          </Button>
          <Button variant="ghost" onClick={() => setSessionOpen(false)}>
            Done
          </Button>
        </div>
      </div>
    ) : question ? (
      <QuestionView actions={actions} outcome={outcome} swipe={swipe} answers={answerForm} q={q} mascot={mascot} rounds={rounds} sessionOpen={sessionOpen} setSessionOpen={setSessionOpen} mode={mode} animations={animations} progress={progress} tips={tips} />
    ) : sessionOpen && showComplete && mode === "refresh" ? (
      <div className="empty-state session-complete">
        <Confetti />
        <div className="fx win-char"><Char pose="win" px={5} /></div>
        <Check size={42} />
        <h2>Refresh complete</h2>
        <p>
          You refreshed all {refreshTotal} known words in this topic.
        </p>
        <SessionSummary score={sessionScore} />
        <WordOffers {...offers} />
        <div className="session-complete-actions">
          {/* Done is the main button, the restart the quiet one below it (owner, 2026-12-22). */}
          <Button onClick={() => setSessionOpen(false)}>Done</Button>
          <Button variant="ghost" onClick={restartRefresh}>
            <RefreshCw size={17} />
            Refresh again
          </Button>
        </div>
      </div>
    ) : sessionOpen && showComplete ? (
      <div className="empty-state session-complete">
        <Confetti />
        <div className="fx win-char"><Char pose="win" px={5} /></div>
        <Check size={42} />
        <h2>Session complete</h2>
        <p>You finished every word in this list.</p>
        <SessionSummary score={sessionScore} />
        <WordOffers {...offers} />
        <div className="session-complete-actions">
          <Button onClick={() => setSessionOpen(false)}>Done</Button>
          <Button variant="ghost" onClick={mode === "refresh" ? restartRefresh : resetSession}>
            <RefreshCw size={17} />
            {mode === "learn" ? "Start session" : "Practice this list again"}
          </Button>
        </div>
      </div>
    ) : showComplete && nextTotal > 0 ? (
      <div className="session-start" data-tour="session-start" data-perch-home>
        <span className="eyebrow">Done</span>
        <h2>Session complete</h2>
        {pickers}
        <p>{nextTotal} words</p>
        <Button
          className="primary-action"
          onClick={() => {
            holdKeyboard();
            if (mode === "refresh") restartRefresh();
            else resetSession();
            setSessionOpen(true);
          }}
        >
          <RefreshCw size={18} />
          Start session
        </Button>
      </div>
    ) : (
      <div className="empty-state" data-perch-home>
        <BookOpen size={38} />
        <h2>
          {mode === "learn"
            ? "All new words are sorted"
            : "Nothing to practice here"}
        </h2>
        {!sessionOpen && pickers}
        <p>
            {drillOf(resolved)?.emptyNote ?? "Try another topic, status, or mode."}
        </p>
        <Button
          onClick={() =>
            chooseMode(mode === "learn" ? "smart" : "learn")
          }
        >
          {mode === "learn" ? "Start practice" : "Sort new words"}
        </Button>
      </div>
    )}
    </SessionFooterContext.Provider>
  ));
}
