"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, Brain, Clock3, Check, ChevronDown, Eye, Lightbulb, Languages, MoreHorizontal, RefreshCw, Sparkles, Play, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";
import { Confetti, Char, StreakFire } from "@/components/pixel-fx";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Toaster } from "@/components/ui/sonner";
import { CONJUGATION_PERSONS, GOETHE_WORDS, TOPICS, VocabWord } from "./word-data";
import { SEPARABLE_PROMPTS } from "./separable-prompts";
import {
  matchesConjugation,
  matchesGerman,
  matchesMeaning,
  matchesPlural,
} from "@/lib/answers";
import { writeTutorialState } from "@/lib/tutorial";
import { IntroScreen, TourOverlay } from "@/components/tutorial/Tutorial";
import { Perch } from "@/components/perch/Perch";
import { PictureContext } from "@/components/word-picture";
import { seedCount } from "@/lib/session-order";
import { Drill, Mode, Status, ProgressItem, ProgressMap, SessionScore, SessionHistoryEntry, WordEdits } from "@/app/types";
import { EMPTY_SESSION_SCORE, PERCH_ENABLED, WORD_PICTURES_ENABLED, TEXT_MODES } from "@/app/config";
import { sessionProgressLabel, stateLabel } from "@/lib/labels";
import { label, hasConjugation, germanAnswerText, defaultHint } from "@/lib/words";
import { required, state, answerAccuracySum, answerAccuracyCount } from "@/lib/progress";
import { restorePracticeSnapshots, restorePracticeQueues, restoreSessionScores } from "@/lib/storage";
import { hash, seededHash, practiceSessionKey, orderSessionKey, scoreSessionKey, orderSeedFor } from "@/lib/session-keys";
import { memoryTip } from "@/lib/tips";
import { meaningAnswer, ukMeaningAnswer, meaningAnswerText } from "@/lib/meanings";
import { LocaleContext, localizeText, localizeNode } from "@/lib/localize";
import { playWord } from "@/lib/speech";
import { WordTitle } from "@/components/word/WordTitle";
import { SortWordBody } from "@/components/word/SortWordBody";
import { ArticlePicker } from "@/components/word/ArticlePicker";
import { WordStats } from "@/components/word/WordStats";
import { SortCounts } from "@/components/stats/SortCounts";
import { SessionSummary } from "@/components/stats/SessionSummary";
import { SessionHistory } from "@/components/stats/SessionHistory";
import { Result } from "@/components/session/Result";
import { SessionFooterContext, SessionFooter } from "@/components/session/SessionFooter";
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
import { useSwipeDemo, useSwipeDeck } from "@/hooks/use-swipe-deck";
import { useWordEditor } from "@/hooks/use-word-editor";
import { WordDialog } from "@/components/word/WordDialog";
import { AppHeader } from "@/components/app/AppHeader";
import { WordBankTab } from "@/components/bank/WordBankTab";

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
  const { animations, setAnimations, perchOn, setPerchOn } = useDisplaySettings();
  const { streak, setStreak, streakBroke, setStreakBroke, cheer, setCheer, charRun, setCharRun } = useMascotState();
  const exitingRef = useRef(false);
  const [footerEl, setFooterEl] = useState<HTMLDivElement | null>(null);
  const [ready, setReady] = useState(false);
  // First-run intro and guided tour (components/tutorial, lib/tutorial.ts). Never shown over an open session.
  const { tutorial, setTutorial, tourReturn } = useTutorialState();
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
  const { meaning, setMeaning, recall, setRecall, article, setArticle, shakeId, setShakeId, shaking, setShaking, plural, setPlural, conjugationAnswers, setConjugationAnswers, pastAuxiliary, setPastAuxiliary, pastParticiple, setPastParticiple, pastAnswers, setPastAnswers, separableVerb, setSeparableVerb, separablePrefix, setSeparablePrefix, clearAnswers } = answerForm;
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
  const words = useMemo(
    () =>
      [...custom, ...GOETHE_WORDS].map((word) => {
        const merged = wordEdits[word.id]
          ? { ...word, ...wordEdits[word.id], id: word.id }
          : word;
        return merged.topic === "Modal verbs"
          ? { ...merged, kind: "modal verb" as const }
          : merged;
      }),
    [custom, wordEdits],
  );
  const topicCounts = useMemo(() => {
    const totals: Record<string, number> = {
      "All words": words.length,
      "My words": custom.length,
    };
    for (const word of words) {
      if (word.topic !== "My words")
        totals[word.topic] = (totals[word.topic] || 0) + 1;
    }
    return totals;
  }, [words, custom]);
  const topicWords = useMemo(
    () =>
      topic === "All words"
        ? words
        : topic === "My words"
          ? words.filter((w) => w.topic === "My words")
          : words.filter((w) => w.topic === topic),
    [words, custom, topic],
  );
  const counts = useMemo(
    () =>
      words.reduce((a, w) => (a[state(w, progress[w.id])]++, a), {
        new: 0,
        learning: 0,
        needs: 0,
        known: 0,
      } as Record<Status, number>),
    [words, progress],
  );
  const bankCounts = useMemo(
    () =>
      topicWords.reduce((totals, word) => {
        totals[state(word, progress[word.id])] += 1;
        return totals;
      }, {
        new: 0,
        learning: 0,
        needs: 0,
        known: 0,
      } as Record<Status, number>),
    [topicWords, progress],
  );
  const bankLearningStats = useMemo(() => {
    const items = topicWords
      .map((word) => progress[word.id])
      .filter((item): item is ProgressItem => Boolean(item));
    const answers = items.reduce((sum, item) => sum + item.seen, 0);
    const accuracySum = items.reduce(
      (sum, item) => sum + answerAccuracySum(item),
      0,
    );
    const accuracyCount = items.reduce(
      (sum, item) => sum + answerAccuracyCount(item),
      0,
    );
    return {
      answers,
      accuracy: accuracyCount
        ? Math.round((accuracySum / accuracyCount) * 100)
        : 0,
      studied: topicWords.length - bankCounts.new,
    };
  }, [topicWords, progress, bankCounts.new]);
  const bankFilters = useWordBankFilters(topicWords, progress, locale);
  const { setVisibleWordCount } = bankFilters;
  const eligiblePool = useMemo(() => {
    let p = topicWords.filter((w) =>
      mode === "learn"
        ? state(w, progress[w.id]) === "new"
        : mode === "refresh"
          ? state(w, progress[w.id]) === "known"
          : state(w, progress[w.id]) !== "new",
    );
    if (focus !== "priority" && mode !== "learn" && mode !== "refresh")
      p = p.filter((w) => state(w, progress[w.id]) === focus);
    if (mode === "forms") p = p.filter((w) => required(w).includes("forms"));
    if (mode === "conjugation" || mode === "conjugation_irregular") p = p.filter(hasConjugation);
    if (mode === "conjugation_irregular") p = p.filter((w) => w.irregularPresent);
    if (mode === "past") p = p.filter((w) => Boolean(w.past));
    if (mode === "separable") p = p.filter((w) => w.kind === "verb" && Boolean(SEPARABLE_PROMPTS[w.german]));
    return p.sort((a, b) => {
      const order = { learning: 0, needs: 1, known: 2, new: 3 };
      const priorityOrder =
        focus === "priority" && mode !== "learn" && mode !== "refresh"
          ? order[state(a, progress[a.id])] -
            order[state(b, progress[b.id])]
          : 0;
      return (
        priorityOrder ||
        seededHash(orderSeed, a.id) - seededHash(orderSeed, b.id) ||
        hash(a.id) - hash(b.id)
      );
    });
  }, [topicWords, mode, focus, progress, orderSeed]);
  const { pool, queue } = useSessionQueue({ ready, mode, sessionIds, eligiblePool, orderSeed, words, refreshIds, sessionDone, setSessionIds, setSessionDone });
  const focusedQueue = queue;
  const question = focusedQueue[0];
  const questionToken = question?.id;
  const questionStatus = question ? state(question, progress[question.id]) : "new";
  const resolved: Mode = question
    ? mode === "smart"
      ? (() => {
          // Mix exercise types: pick one of the word's unfinished drills, stable for this session.
          // Each restart of the list moves every word on to its next drill (no repeat of last time).
          const all = required(question);
          const open = all.filter((m) => !progress[question.id]?.passed?.[m]);
          const pool = open.length ? open : all;
          return pool[(hash(question.id) + seedCount(orderSeed)) % pool.length] || "recall";
        })()
      : mode === "refresh"
        ? required(question)[
            (hash(question.id) + refreshRound) % required(question).length
          ] ||
          "recall"
        : mode === "conjugation_irregular"
          ? "conjugation"
        : mode
    : mode;
  const { proxyRef, holdKeyboard, keepFocusDown, keepFieldFocus } = useKeyboardHold(question, resolved);
  const isNoun = question?.kind === "noun" && !!question.article;
  const conjugationRows = question?.conjugation
    ? CONJUGATION_PERSONS.map(
        (person) => [person, question.conjugation![person]] as const,
      )
    : [];
  const conjugationReady =
    conjugationRows.length > 0 &&
    conjugationRows.every(([person]) => Boolean(conjugationAnswers[person]?.trim()));
  const past = question?.past;
  const pastRows = past?.kind === "preterite"
    ? CONJUGATION_PERSONS.map((person) => [person, past[
        person === "er/sie/es" ? "er" : person === "sie/Sie" ? "sie" : person
      ]] as const)
    : [];
  const pastReady = past?.kind === "perfekt"
    ? Boolean(pastAuxiliary && pastParticiple.trim())
    : pastRows.length > 0 && pastRows.every(([person]) => Boolean(pastAnswers[person]?.trim()));
  const separablePrompt = question ? SEPARABLE_PROMPTS[question.german] : undefined;
  const separableReady = Boolean(separableVerb.trim() && separablePrefix.trim());
  const questionTip = question ? memoryTip(question, tips) : "";
  const nextQuestion = focusedQueue[1];
  const afterNextQuestion = focusedQueue[2];
  const { swipeDemoFor, setSwipeDemoFor } = useSwipeDemo({ sessionOpen, mode, questionToken });
  const questionHint = question
    ? (hints[question.id] || "").trim() || (resolved === "recall" ? defaultHint(question.id, locale) : "")
    : "";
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
  const { resetSession, restartRefresh, chooseMode, selectTopic } = useSessionActions({ mode, topic, focus, refreshRound, orderSeed, eligiblePool, pool, refreshIds, sessionIds, setOrderSeed, setRefreshRound, setRefreshIds, setRefreshTotal, setSessionIds, setSessionDone, setSessionScore, setRoundAck, setMode, setTopic, setCategoryOpen, setVisibleWordCount, reset });
  useRefreshQueueFill({ ready, mode, refreshIds, pool, setRefreshIds, setRefreshTotal });
  useStaleSessionCleanup({ ready, words, progress, mode, topic, focus, sessionOpen, refreshIds, refreshTotal, sessionIds, sessionDone, setRefreshIds, setSessionIds });
  const { check, advanceNow, addLearningNow, skipNow } = useGrading(
    { question, questionToken, questionStatus, resolved, isNoun, conjugationRows, past, pastRows, separablePrompt },
    answerForm,
    { locale, mode, progress, setProgress, checked, setChecked, result, setResult, setSessionScore, setHistoryEvent, setRefreshIds, setSessionDone, streak, setStreak, setStreakBroke, setCheer, reset },
  );
  // Old card slides away before the next one comes in.
  const withExit =
    <A extends unknown[]>(fn: (...a: A) => void) =>
    (...a: A) => {
      if (exitingRef.current) return;
      holdKeyboard();
      const card = animations && sessionOpen
        ? document.querySelector<HTMLElement>(".session-window .practice-card")
        : null;
      if (!card) {
        fn(...a);
        return;
      }
      exitingRef.current = true;
      card.classList.add("card-out");
      window.setTimeout(() => {
        exitingRef.current = false;
        fn(...a);
      }, 150);
    };
  const advance = withExit(advanceNow);
  const skip = withExit(skipNow);
  const { flyCard, swipeHandlers } = useSwipeDeck({ exitingRef, animations, addLearningNow, skipNow });
  const speak = (w: VocabWord) => playWord(w);
  const changeWordStatus = useCallback((w: VocabWord, nextStatus: Status) => {
    setProgress((p) => {
      const old = p[w.id] || { seen: 0, earned: 0, possible: 0 };
      return {
        ...p,
        [w.id]: {
          ...old,
          statsVersion: 2,
          status: nextStatus,
          known: nextStatus === "known",
        },
      };
    });
    toast.success(localizeText(`${label(w)} moved to ${stateLabel[nextStatus]}`, locale));
  }, []);
  const moveCurrentWordTo = (nextStatus: Exclude<Status, "new">) => {
    if (!question) return;
    setProgress((p) => {
      const old = p[question.id] || { seen: 0, earned: 0, possible: 0 };
      return {
        ...p,
        [question.id]: {
          ...old,
          statsVersion: 2,
          status: nextStatus,
          known: nextStatus === "known",
        },
      };
    });
    if (mode === "refresh")
      setRefreshIds((ids) => ids?.filter((id) => id !== question.id) || []);
    else
      setSessionDone((ids) =>
        ids.includes(questionToken!) ? ids : [...ids, questionToken!],
      );
    setHistoryEvent((event) => event + 1);
    toast.success(localizeText(`${label(question)} moved to ${stateLabel[nextStatus]}`, locale));
    reset();
  };
  // After Check: what the user typed, part by part, each marked right or wrong (shown in the result card in
  // green or red). The article is shown separately with the article boxes.
  const checkedAnswers: { text: string; ok: boolean }[] = (() => {
    if (!checked || !question) return [];
    const out: { text: string; ok: boolean }[] = [];
    const add = (text: string, ok: boolean) => { if (text.trim()) out.push({ text: text.trim(), ok }); };
    if (resolved === "meaning")
      add(meaning, matchesMeaning(meaning, meaningAnswer(question), locale === "uk" ? ukMeaningAnswer(question) : ""));
    else if (resolved === "recall") add(recall, matchesGerman(recall, question));
    else if (resolved === "forms") add(plural, matchesPlural(plural, question));
    else if (resolved === "past" && past?.kind === "perfekt") {
      if (pastAuxiliary) add(pastAuxiliary, pastAuxiliary === past.auxiliary);
      add(pastParticiple, matchesConjugation(pastParticiple, past.participle));
    } else if (resolved === "separable" && separablePrompt) {
      add(separableVerb, matchesConjugation(separableVerb, separablePrompt.verb));
      add(separablePrefix, matchesConjugation(separablePrefix, separablePrompt.prefix));
    }
    return out;
  })();
  // Conjugation and Past of sein / haben: one row per person (correct form, then a tick or the user's wrong answer).
  const checkedRows: { person: string; expected: string; answer: string; ok: boolean }[] | null = (() => {
    if (!checked || !question) return null;
    const list = resolved === "conjugation" ? conjugationRows : resolved === "past" && past?.kind === "preterite" ? pastRows : null;
    if (!list) return null;
    const answers: Record<string, string> = resolved === "conjugation" ? conjugationAnswers : pastAnswers;
    return list.map(([person, expected]) => {
      const answer = (answers[person] || "").trim();
      return { person, expected, answer, ok: matchesConjugation(answer, expected) };
    });
  })();
  // The picked article is shown as a tag with a tick or a cross for drills that asked for it.
  const checkedArticle = checked && question?.article && ((resolved === "recall" && isNoun) || resolved === "forms")
    ? (article || "")
    : null;
  const canMarkQuestionKnown = Boolean(
    question &&
      result &&
      result.earned === result.possible &&
      questionStatus !== "known" &&
      required(question).every(
        (drill) => drill === resolved || progress[question.id]?.passed?.[drill],
      ),
  );
  const { sessionTotal, sessionCompleted, sessionProgress, inRounds, roundBreak, roundStart, roundTotal, roundCompleted, roundNumber, roundCount, roundProgress } = sessionRounds({ mode, refreshTotal, pool, queue, sessionOpen, question, roundAck });
  const { roundScore } = useRoundMarks({ ready, mode, topic, focus, refreshRound, orderSeed, roundBreak, roundNumber, sessionScore });
  const { sortCounts } = useSortCounts({ mode, pool, sessionDone, progress });
  useRoundBreakFocus(sessionOpen, roundBreak, question, proxyRef);
  const openSession = () => {
    setRoundAck(sessionCompleted);
    setSessionOpen(true);
  };
  const showComplete =
    !question &&
    ((mode === "refresh" && refreshTotal > 0) || (pool.length > 0 && focusedQueue.length === 0));
  useBlurOnComplete(showComplete, proxyRef);
  useCharRun(sessionOpen, sessionCompleted, setCharRun);
  useSessionHistoryLog({ ready, historyEvent, lastHistoryEvent, sessionTotal, sessionCompleted, sessionScore, mode, topic, focus, refreshRound, orderSeed, setSessionHistory });
  const changeLocale = (selected: "en" | "uk") => {
    setLocale(selected);
    try {
      localStorage.setItem("wortly-locale", selected);
      localStorage.setItem("wortly-locale-user-selected", selected);
    } catch { /* Keep the current selection even if storage is unavailable. */ }
    document.documentElement.lang = selected;
  };
  const DRILL_MODES = [
    { id: "meaning", name: "Meaning", note: "German → English", icon: Sparkles },
    { id: "recall", name: "Recall", note: "English → German", icon: BookOpen },
    { id: "forms", name: "Noun forms", note: "Article + plural", icon: BookOpen },
    { id: "conjugation", name: "Conjugation", note: "Present-tense forms", icon: Languages },
    { id: "past", name: "Past tense", note: "Perfekt + war / hatte", icon: Clock3 },
    { id: "separable", name: "Separable verbs", note: "Complete short sentences", icon: Languages },
  ] as const;
  const activeDrill = DRILL_MODES.find(
    (m) => m.id === mode || (m.id === "conjugation" && mode === "conjugation_irregular"),
  );
  const categoryStrip = (
    <div className="category-picker-shell" data-tour="category">
      <div className="category-picker-label">
        <span className="eyebrow">Category</span>
        <small>Choose a word group</small>
      </div>
      <Popover open={categoryOpen} onOpenChange={setCategoryOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            className="category-picker-trigger"
            aria-label={`Category: ${topic}`}
          >
            <span className="category-picker-trigger-copy">
              <strong>{topic}</strong>
              <small>{topicWords.length} words</small>
            </span>
            <ChevronDown size={17} aria-hidden="true" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="category-picker-popover"
          onOpenAutoFocus={(event) => event.preventDefault()}
        >
          <Command>
            <CommandInput placeholder="Search categories" />
            <CommandList>
              <CommandEmpty>No categories found.</CommandEmpty>
              <CommandGroup heading="Categories">
                {TOPICS.map((t) => {
                  return (
                    <CommandItem
                      key={t}
                      value={t}
                      onSelect={() => selectTopic(t)}
                    >
                      <span className="category-picker-option-copy">
                        <strong>{t}</strong>
                        <small>{topicCounts[t] || 0} words</small>
                      </span>
                      <Check
                        size={16}
                        className={
                          topic === t
                            ? "category-picker-check"
                            : "category-picker-check is-hidden"
                        }
                        aria-hidden="true"
                      />
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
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
      <AppHeader counts={counts} changeLocale={changeLocale} animations={animations} setAnimations={setAnimations} perchOn={perchOn} setPerchOn={setPerchOn} sessionOpen={sessionOpen} setTutorial={setTutorial} openNew={openNew} />
      {tab === "history" ? (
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
            <div className={`practice-filters${mode === "refresh" || mode === "learn" ? "" : " two"}`}>
            {categoryStrip}
            {mode !== "refresh" && mode !== "learn" && (
              <div className="practice-focus-control">
                <span>Practice list</span>
                {(
                  <Select
                    value={focus}
                    onValueChange={(v) => {
                      const nextFocus = v as typeof focus;
                      const nextSessionKey = practiceSessionKey(
                        mode,
                        topic,
                        nextFocus,
                      );
                      setFocus(nextFocus);
                      setOrderSeed(
                        orderSeedFor(
                          orderSessionKey(
                            mode,
                            topic,
                            nextFocus,
                            refreshRound,
                          ),
                        ),
                      );
                      setSessionIds(
                        restorePracticeQueues()[nextSessionKey] ?? null,
                      );
                      setSessionDone(
                        restorePracticeSnapshots()[nextSessionKey] || [],
                      );
                      setSessionScore(
                        restoreSessionScores()[
                          scoreSessionKey(
                            mode,
                            topic,
                            nextFocus,
                            refreshRound,
                          )
                        ] || EMPTY_SESSION_SCORE,
                      );
                      reset();
                    }}
                  >
                    <SelectTrigger className="focus-status-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent
                      className="focus-status-menu"
                      position="popper"
                      align="start"
                    >
                      <SelectItem className="focus-status-item status-learning" value="learning">
                        <span className="status-dot" /> Learning
                      </SelectItem>
                      <SelectItem className="focus-status-item status-needs" value="needs">
                        <span className="status-dot" /> Needs practice
                      </SelectItem>
                      <SelectItem className="focus-status-item status-known" value="known">
                        <span className="status-dot" /> Known
                      </SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </div>
            )}
            </div>
            {mode !== "refresh" && <aside>
              <span className="eyebrow">Choose a mode</span>
              <div className="practice-mode-list">
                {(
                  [
                    {
                      id: "learn",
                      name: "Sort new words",
                      note: "Decide what to learn",
                      icon: Eye,
                    },
                    {
                      id: "smart",
                      name: "Smart mix",
                      note: "Adaptive practice",
                      icon: Brain,
                    },
                  ] as const
                ).map((m) => (
                  <button
                    className={mode === m.id ? "selected" : ""}
                    key={m.id}
                    data-tour={`mode-${m.id}`}
                    onClick={() => chooseMode(m.id)}
                  >
                    <m.icon size={18} />
                    <span>
                      <b>{m.name}</b>
                      <small>{m.note}</small>
                    </span>
                  </button>
                ))}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className={activeDrill ? "selected" : ""} data-tour="drills">
                      {activeDrill ? <activeDrill.icon size={18} /> : <MoreHorizontal size={18} />}
                      <span>
                        <b>{activeDrill ? (locale === "uk" && activeDrill.id === "separable" ? "Відокремлю\u00ADвані дієслова" : activeDrill.name) : "More drills"}</b>
                        <small>{activeDrill ? activeDrill.note : "Choose an exercise"}</small>
                      </span>
                      <ChevronDown size={14} className="drill-chevron" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="practice-word-menu">
                    <DropdownMenuLabel>Choose a drill</DropdownMenuLabel>
                    {DRILL_MODES.map((m) => (
                      <DropdownMenuItem key={m.id} onSelect={() => chooseMode(m.id)}>
                        <m.icon /> {m.name}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              {(mode === "conjugation" || mode === "conjugation_irregular") && (
                <label className="irregular-filter">
                  <input
                    type="checkbox"
                    checked={mode === "conjugation_irregular"}
                    onChange={(e) => chooseMode(e.target.checked ? "conjugation_irregular" : "conjugation")}
                  />
                  Irregular forms only
                </label>
              )}
            </aside>}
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
                <>
                <div className="session-header">
                  {sessionOpen && (
                    <button
                      type="button"
                      className="session-close"
                      aria-label="Close session"
                      onClick={() => setSessionOpen(false)}
                    >
                      <X size={20} strokeWidth={2.6} />
                    </button>
                  )}
                  <div className="session-progress-label">
                    <span className="sr-only">{sessionProgressLabel[mode]}</span>
                    {inRounds && <span className="sr-only">{`Round ${roundNumber} of ${roundCount}`}</span>}
                    <div className="progress-run">
                      <Progress value={roundProgress} />
                      {animations && (
                        <span
                          className="char-slot"
                          style={{ left: `clamp(11px, ${roundProgress}%, calc(100% - 11px))` }}
                        >
                          <Char pose={charRun ? "run" : "idle"} hopKey={cheer} />
                        </span>
                      )}
                    </div>
                    <div className="session-progress-actions">
                      {resolved !== "learn" && <StreakFire streak={streak} broke={streakBroke} />}
                      <strong>
                        <span key={roundCompleted} className="tick">{roundCompleted}</span> / {roundTotal}
                      </strong>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="practice-word-menu-trigger"
                            aria-label="Practice actions"
                          >
                            <MoreHorizontal size={18} />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="end"
                          className="practice-word-menu"
                        >
                          <DropdownMenuLabel>Move word to</DropdownMenuLabel>
                          <DropdownMenuItem
                            disabled={questionStatus === "learning"}
                            onSelect={() => moveCurrentWordTo("learning")}
                          >
                            <BookOpen /> Learning
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            disabled={questionStatus === "needs"}
                            onSelect={() => moveCurrentWordTo("needs")}
                          >
                            <Brain /> Needs practice
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            disabled={questionStatus === "known"}
                            onSelect={() => moveCurrentWordTo("known")}
                          >
                            <Check /> Known
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onSelect={resetSession}>
                            <RefreshCw /> Reset session
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                  </div>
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
                    <>
                      <span className="swipe-tag swipe-tag-add" aria-hidden="true">Add to learning</span>
                      <span className="swipe-tag swipe-tag-skip" aria-hidden="true">Skip</span>
                      <SortWordBody word={question} tip={questionTip} onSpeak={() => speak(question)} />
                      <SessionFooter>
                      <div className="card-actions sort-actions">
                        <Button variant="outline" onClick={() => flyCard("left")}>
                          <ArrowLeft size={16} />
                          Skip
                        </Button>
                        <Button onClick={() => flyCard("right")}>
                          Add to learning
                          <ArrowRight size={16} />
                        </Button>
                      </div>
                      </SessionFooter>
                    </>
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
                  ) : resolved === "recall" ? (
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
                  ) : resolved === "separable" && separablePrompt ? (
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
                  ) : resolved === "past" && past ? (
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
                  ) : resolved === "conjugation" ? (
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
                  ) : (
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
                  <div className="session-complete-actions">
                    <Button onClick={restartRefresh}>
                      <RefreshCw size={17} />
                      Refresh again
                    </Button>
                    {sessionOpen && (
                      <Button variant="ghost" onClick={() => setSessionOpen(false)}>
                        Done
                      </Button>
                    )}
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
                  <div className="session-complete-actions">
                    <Button onClick={mode === "refresh" ? restartRefresh : resetSession}>
                      <RefreshCw size={17} />
                      {mode === "learn" ? "Start session" : "Practice this list again"}
                    </Button>
                    {sessionOpen && (
                      <Button variant="ghost" onClick={() => setSessionOpen(false)}>
                        Done
                      </Button>
                    )}
                  </div>
                </div>
              ) : showComplete ? (
                <div className="session-start" data-tour="session-start" data-perch-home>
                  <span className="eyebrow">Done</span>
                  <h2>Session complete</h2>
                  <p>{sessionTotal} words</p>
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
                  <p>
                      {resolved === "forms"
                        ? "This mode contains studied nouns with plural information."
                        : resolved === "conjugation"
                          ? "This mode contains studied verbs with present-tense forms."
                        : resolved === "past"
                          ? "This mode contains studied verbs with A1 past forms."
                        : resolved === "separable"
                          ? "This mode contains studied separable verbs."
                        : "Try another topic, status, or mode."}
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
