"use client";

import { useRef, useState } from "react";
import { BookOpen, Brain, RefreshCw, X } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Toaster } from "@/components/ui/sonner";
import { VocabWord } from "./word-data";
import { writeTutorialState } from "@/lib/tutorial";
import { IntroScreen, TourOverlay } from "@/components/tutorial/Tutorial";
import { Perch } from "@/components/perch/Perch";
import { PictureContext } from "@/components/word-picture";
import { Mode, Status, ProgressMap, SessionScore, SessionHistoryEntry, WordEdits } from "@/app/types";
import { EMPTY_SESSION_SCORE, PERCH_ENABLED, WORD_PICTURES_ENABLED, TEXT_MODES } from "@/app/config";
import { LocaleContext, localizeText, localizeNode } from "@/lib/localize";
import { playWord } from "@/lib/speech";
import { SessionHistory } from "@/components/stats/SessionHistory";
import { useKeyboardHold, useBlurOnResult, useAnswerFieldAttributes, useFocusQuestionField, useBlurOnClose, useRoundBreakFocus, useBlurOnComplete } from "@/hooks/use-keyboard";
import { useSessionWindow } from "@/hooks/use-session-window";
import { useDisplaySettings, useFxOffClass } from "@/hooks/use-settings";
import { useMascotState, useMascotReset, useCharRun } from "@/hooks/use-mascot";
import { useWordBankFilters } from "@/hooks/use-word-bank-filters";
import { useLoadSavedData, usePersistData } from "@/hooks/use-stored-data";
import { useSessionQueue, useRefreshQueueFill, useStaleSessionCleanup, useSessionHistoryLog } from "@/hooks/use-session-queue";
import { useSessionActions } from "@/hooks/use-session-actions";
import { useTutorialState, useTourActions } from "@/hooks/use-tutorial-flow";
import { useGrading } from "@/hooks/use-grading";
import { useAnswerForm } from "@/hooks/use-answer-form";
import { sessionRounds } from "@/lib/rounds";
import { useRoundMarks, useSortCounts } from "@/hooks/use-rounds";
import { useSwipeDemo, useSwipeDeck, cardExit } from "@/hooks/use-swipe-deck";
import { useWordEditor } from "@/hooks/use-word-editor";
import { WordDialog } from "@/components/word/WordDialog";
import { AppHeader } from "@/components/app/AppHeader";
import { SettingsPage } from "@/components/app/SettingsPage";
import { InfoPage } from "@/components/app/InfoPage";
import { WordBankTab } from "@/components/bank/WordBankTab";
import { CategoryPicker } from "@/components/practice/CategoryPicker";
import { ModePicker } from "@/components/practice/ModePicker";
import { PracticeListPicker } from "@/components/practice/PracticeListPicker";
import { currentQuestion } from "@/lib/current-question";
import { SessionScreens } from "@/components/session/SessionScreens";
import { useWordLists } from "@/hooks/use-word-lists";
import { checkedOutcome } from "@/lib/checked-outcome";
import { useStatusOffers } from "@/hooks/use-status-offers";
import { useMenuPage } from "@/hooks/use-menu-page";
import { usePreloadPoses } from "@/hooks/use-preload-poses";
import { useWordStatus } from "@/hooks/use-word-status";
import { STORAGE_KEYS } from "@/lib/storage-keys";

export default function Home() {
  const [locale, setLocale] = useState<"en" | "uk">("en");
  const [progress, setProgress] = useState<ProgressMap>({});
  const [custom, setCustom] = useState<VocabWord[]>([]);
  const [wordEdits, setWordEdits] = useState<WordEdits>({});
  const [tips, setTips] = useState<Record<string, string>>({});
  const [hints, setHints] = useState<Record<string, string>>({});
  const hintsRef = useRef(hints);
  hintsRef.current = hints;
  const [sessionOpen, setSessionOpen] = useState(false);
  // Sort new words rounds: the sorted count at which the last round break was dismissed
  // (or the session was opened), so the break shows once per round.
  const [roundAck, setRoundAck] = useState(0);
  const settings = useDisplaySettings();
  const { animations, perchOn, knownAfter, practiceAfter } = settings;
  const mascot = useMascotState();
  const { setStreak, setStreakBroke, setCheer, setCharRun, streak } = mascot;
  const exitingRef = useRef(false);
  const [footerEl, setFooterEl] = useState<HTMLDivElement | null>(null);
  const [ready, setReady] = useState(false);
  // First-run intro and guided tour (components/tutorial, lib/tutorial.ts). Never shown over an open session.
  const { tutorial, setTutorial, tourReturn } = useTutorialState();
  const { menuPage, openPage, closePage, showTutorial } = useMenuPage(setTutorial);
  const [tab, setTab] = useState("practice");
  const [topic, setTopic] = useState<string>("All words");
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [mode, setMode] = useState<Mode>("learn");
  const [focus, setFocus] = useState<Status | "priority">("learning");
  const [sessionIds, setSessionIds] = useState<string[] | null>(null);
  const [sessionDone, setSessionDone] = useState<string[]>([]);
  const [sessionScore, setSessionScore] = useState<SessionScore>(EMPTY_SESSION_SCORE);
  const [sessionHistory, setSessionHistory] = useState<SessionHistoryEntry[]>([]);
  const [historyEvent, setHistoryEvent] = useState(0);
  const lastHistoryEvent = useRef(0);
  const answerForm = useAnswerForm();
  const { clearAnswers } = answerForm;
  const [revealed, setRevealed] = useState(false);
  const [checked, setChecked] = useState(false);
  const [result, setResult] = useState<{
    earned: number;
    possible: number;
  } | null>(null);
  const [refreshIds, setRefreshIds] = useState<string[] | null>(null);
  const [refreshTotal, setRefreshTotal] = useState(0);
  const [refreshRound, setRefreshRound] = useState(0);
  const [orderSeed, setOrderSeed] = useState("wortly-initial-order");
  // Own photos by word id (the dialog's unsaved choice is photoDraft in hooks/use-word-editor.ts).
  const [pictures, setPictures] = useState<Record<string, string>>({});
  const wordEditor = useWordEditor({ locale, hintsRef, setWordEdits, setTips, setHints, setProgress, setCustom, setPictures });
  const { openEdit, openNew } = wordEditor;
  useLoadSavedData({ setLocale, setProgress, setCustom, setPictures, setWordEdits, setTips, setHints, setTab, setTopic, setMode, setSessionIds, setSessionDone, setFocus, setRefreshIds, setRefreshTotal, setRefreshRound, setSessionScore, setSessionHistory, setOrderSeed, setReady, setTutorial }, locale);
  usePersistData({ ready, progress, custom, wordEdits, tips, hints, tab, topic, mode, focus, refreshRound, sessionScore, sessionHistory, refreshIds, refreshTotal, sessionDone, sessionIds });
  const { words, topicCounts, topicWords, counts, bankCounts, bankLearningStats, eligiblePool } = useWordLists({ custom, wordEdits, topic, progress, mode, focus, orderSeed });
  const bankFilters = useWordBankFilters(topicWords, progress, locale);
  const { setVisibleWordCount } = bankFilters;
  const { pool, queue } = useSessionQueue({ ready, mode, sessionIds, eligiblePool, orderSeed, words, refreshIds, sessionDone, setSessionIds, setSessionDone });
  const q = currentQuestion({ queue, mode, progress, orderSeed, refreshRound, answers: answerForm, tips, hints, locale });
  const { question, questionToken, questionStatus, resolved, isNoun, conjugationRows, past, pastRows, separablePrompt } = q;
  const { proxyRef, holdKeyboard, keepFocusDown, keepFieldFocus } = useKeyboardHold(question, resolved);
  const { swipeDemoFor, setSwipeDemoFor } = useSwipeDemo({ sessionOpen, mode, questionToken });
  // Modes with a text field: the on-screen keyboard covers the bottom of the window (seen on iPhone),
  // so their buttons sit right under the field instead of in the pinned footer.
  // After Check there is no field left (the result card replaces it) and the keyboard is closed, so the
  // result buttons go to the pinned footer at the bottom of the screen (owner, 2026-12-19).
  const inlineActions =
    sessionOpen &&
    !!question &&
    TEXT_MODES.includes(resolved) &&
    !(checked && result);
  useBlurOnResult(checked, result, proxyRef);
  useAnswerFieldAttributes(sessionOpen);
  useSessionWindow(sessionOpen, setSessionOpen);
  useFxOffClass(animations);
  useMascotReset(sessionOpen, setStreak, setStreakBroke, setCheer);
  useFocusQuestionField(sessionOpen, question, resolved, proxyRef);
  useBlurOnClose(sessionOpen, proxyRef);
  const reset = () => {
    clearAnswers();
    setRevealed(false);
    setChecked(false);
    setResult(null);
  };
  const { resetSession, restartRefresh, chooseMode, selectTopic, chooseFocus } = useSessionActions({ mode, topic, focus, refreshRound, orderSeed, eligiblePool, pool, refreshIds, sessionIds, setOrderSeed, setRefreshRound, setRefreshIds, setRefreshTotal, setSessionIds, setSessionDone, setSessionScore, setRoundAck, setMode, setFocus, setTopic, setCategoryOpen, setVisibleWordCount, reset });
  useRefreshQueueFill({ ready, mode, refreshIds, pool, setRefreshIds, setRefreshTotal });
  useStaleSessionCleanup({ ready, words, progress, mode, topic, focus, sessionOpen, refreshIds, refreshTotal, sessionIds, sessionDone, setRefreshIds, setSessionIds });
  const { check, advanceNow, addLearningNow, skipNow } = useGrading(
    { question, questionToken, questionStatus, resolved, isNoun, conjugationRows, past, pastRows, separablePrompt },
    answerForm,
    { locale, mode, progress, setProgress, checked, setChecked, result, setResult, setSessionScore, setHistoryEvent, setRefreshIds, setSessionDone, streak, setStreak, setStreakBroke, setCheer, reset },
  );
  const withExit = cardExit({ exitingRef, holdKeyboard, animations, sessionOpen });
  const advance = withExit(advanceNow);
  const skip = withExit(skipNow);
  const { flyCard, swipeHandlers } = useSwipeDeck({ exitingRef, animations, addLearningNow, skipNow });
  const speak = (w: VocabWord) => playWord(w);
  const { changeWordStatus, moveCurrentWordTo, moveWords } = useWordStatus({ locale, question, questionToken, mode, setProgress, setRefreshIds, setSessionDone, setHistoryEvent, reset });
  const rounds = sessionRounds({ mode, refreshTotal, pool, queue, sessionOpen, question, roundAck });
  const { sessionTotal, sessionCompleted, roundBreak, roundNumber } = rounds;
  const { roundScore } = useRoundMarks({ ready, mode, topic, focus, refreshRound, orderSeed, roundBreak, roundNumber, sessionScore });
  const { sortCounts } = useSortCounts({ mode, pool, sessionDone, progress });
  useRoundBreakFocus(sessionOpen, roundBreak, question, proxyRef);
  const openSession = () => {
    setRoundAck(sessionCompleted);
    setSessionOpen(true);
  };
  const showComplete =
    !question &&
    ((mode === "refresh" && refreshTotal > 0) || (pool.length > 0 && queue.length === 0));
  const { readyWords, slippedWords } = useStatusOffers({ mode, pool, sessionDone, refreshIds, progress, rounds, showComplete, knownAfter, practiceAfter });
  useBlurOnComplete(showComplete, proxyRef);
  useCharRun(sessionOpen, sessionCompleted, setCharRun);
  useSessionHistoryLog({ ready, historyEvent, lastHistoryEvent, sessionTotal, sessionCompleted, sessionScore, mode, topic, focus, refreshRound, orderSeed, setSessionHistory });
  usePreloadPoses();
  const changeLocale = (selected: "en" | "uk") => {
    setLocale(selected);
    try {
      localStorage.setItem(STORAGE_KEYS.locale, selected);
      localStorage.setItem(STORAGE_KEYS.localeUserSelected, selected);
    } catch { /* Keep the current selection even if storage is unavailable. */ }
    document.documentElement.lang = selected;
  };
  const categoryStrip = (
    <CategoryPicker categoryOpen={categoryOpen} setCategoryOpen={setCategoryOpen} topic={topic} topicWords={topicWords} selectTopic={selectTopic} topicCounts={topicCounts} />
  );
  // Both pickers sit in the start card, so the mode buttons above it never move.
  const practicePickers = (
    <>
      {categoryStrip}
      {mode !== "refresh" && mode !== "learn" && <PracticeListPicker focus={focus} chooseFocus={chooseFocus} />}
    </>
  );
  // QuestionView's groups of props.
  const swipe = { swipeDemoFor, swipeHandlers, setSwipeDemoFor, flyCard };
  const outcome = checkedOutcome({ checked, result, q, answers: answerForm, progress, locale });
  const actions = { moveCurrentWordTo, resetSession, keepFocusDown, keepFieldFocus, speak, advance, skip, check };
  const flow = { resetSession, holdKeyboard, openSession, setRoundAck, setSessionOpen, restartRefresh, chooseMode };
  const offers = {
    known: { words: readyWords, times: knownAfter, move: (list: VocabWord[]) => moveWords(list, "known") },
    practice: { words: slippedWords, times: practiceAfter, move: (list: VocabWord[]) => moveWords(list, "needs") },
  };
  const tr = (text: string) => localizeText(text, locale);
  const { startTour, enterTourStep, closeTour } = useTourActions({ tourReturn, setTutorial, tab, setTab, mode, chooseMode });
  return (
    <LocaleContext.Provider value={locale}>
    <PictureContext.Provider value={WORD_PICTURES_ENABLED ? pictures : null}>
      {localizeNode((
    <main>
      <Toaster position="top-center" />
      <input
        ref={proxyRef}
        className="kbd-proxy"
        aria-hidden="true"
        tabIndex={-1}
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="next"
        onChange={(e) => {
          e.target.value = "";
        }}
      />
      <AppHeader counts={counts} menu={{ settings, openPage, showTutorial }} openNew={openNew} />
      {menuPage === "settings" ? (
        <SettingsPage settings={settings} changeLocale={changeLocale} showTutorial={showTutorial} onBack={closePage} />
      ) : menuPage === "info" ? (
        <InfoPage onBack={closePage} />
      ) : tab === "history" ? (
        <SessionHistory history={sessionHistory} onBack={() => setTab("bank")} />
      ) : (
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="main-tabs" data-tour="tabs">
          <TabsTrigger
            value="practice"
            className={`main-tab ${tab === "practice" && mode !== "refresh" ? "tab-active" : ""}`}
            onClick={() => {
              if (mode === "refresh") chooseMode("smart");
            }}
          >
            <Brain size={16} />
            Practice
          </TabsTrigger>
          <button
            type="button"
            className={`main-tab refresh-main-tab ${tab === "practice" && mode === "refresh" ? "tab-active" : ""}`}
            data-tour="refresh"
            aria-pressed={tab === "practice" && mode === "refresh"}
            onClick={() => {
              setTab("practice");
              chooseMode("refresh");
            }}
          >
            <RefreshCw size={16} />
            Refresh known
          </button>
          <TabsTrigger
            value="bank"
            className={`main-tab ${tab === "bank" ? "tab-active" : ""}`}
          >
            <BookOpen size={16} />
            Word bank
          </TabsTrigger>
        </TabsList>
        {tab === "bank" && categoryStrip}
        <TabsContent value="practice">
          <section className={`practice-layout ${mode === "refresh" ? "refresh-layout" : ""}`}>
            {mode !== "refresh" && <ModePicker mode={mode} chooseMode={chooseMode} />}
            <div className={`trainer${sessionOpen ? " session-window" : ""}${inlineActions ? " session-inline" : ""}`}>
              {sessionOpen && (!question || roundBreak) && (
                <button
                  type="button"
                  className="session-close"
                  aria-label="Close session"
                  onClick={() => setSessionOpen(false)}
                >
                  <X size={20} strokeWidth={2.6} />
                </button>
              )}
              <SessionScreens flow={flow} sessionOpen={sessionOpen} inlineActions={inlineActions} footerEl={footerEl} mode={mode} sortCounts={sortCounts} roundScore={roundScore} actions={actions} outcome={outcome} swipe={swipe} answerForm={answerForm} q={q} mascot={mascot} rounds={rounds} animations={animations} progress={progress} tips={tips} showComplete={showComplete} nextTotal={eligiblePool.length} refreshTotal={refreshTotal} sessionScore={sessionScore} pickers={practicePickers} offers={offers} />
              {sessionOpen && <div className="session-footer" ref={setFooterEl} />}
            </div>
          </section>
        </TabsContent>
        <TabsContent value="bank">
          <WordBankTab topic={topic} filters={bankFilters} bankLearningStats={bankLearningStats} topicWords={topicWords} setTab={setTab} bankCounts={bankCounts} progress={progress} tips={tips} openEdit={openEdit} changeWordStatus={changeWordStatus} />
        </TabsContent>
      </Tabs>
      )}
      <WordDialog editor={wordEditor} pictures={pictures} />
    </main>
  ), locale)}
      {tutorial === "intro" && !sessionOpen && (
        <IntroScreen
          t={tr}
          locale={locale}
          onLocale={changeLocale}
          onStart={startTour}
          onSkip={() => {
            writeTutorialState(localStorage, "skipped");
            setTutorial(null);
          }}
        />
      )}
      {tutorial === "tour" && !sessionOpen && (
        <TourOverlay t={tr} onStepEnter={enterTourStep} onClose={closeTour} />
      )}
      <Perch active={PERCH_ENABLED && animations && perchOn && !sessionOpen && !tutorial} />
    </PictureContext.Provider>
    </LocaleContext.Provider>
  );
}
