"use client";

import { ChangeEvent, FormEvent, createContext, useContext, memo, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Brain,
  Camera,
  Clock3,
  GraduationCap,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  Eye,
  Lightbulb,
  Languages,
  MoreHorizontal,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  SlidersHorizontal,
  Settings,
  Play,
  Upload,
  Volume2,
  X,
} from "lucide-react";
import { createPortal, flushSync } from "react-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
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
import { Slider } from "@/components/ui/slider";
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
import { Article, CONJUGATION_PERSONS, ConjugationPerson, GOETHE_WORDS, TOPICS, VocabWord, WordKind } from "./word-data";
import { SEPARABLE_PROMPTS } from "./separable-prompts";
import {
  clean,
  matchesConjugation,
  matchesGerman,
  matchesMeaning,
  matchesPlural,
} from "@/lib/answers";
import { browserLocale } from "@/lib/locale";
import { DATA_KEYS, isBackupPayload, createBackupPayload } from "@/lib/backup";
import { readTutorialState, tutorialEntry, writeTutorialState, type TourStep } from "@/lib/tutorial";
import { IntroScreen, TourOverlay } from "@/components/tutorial/Tutorial";
import { Perch } from "@/components/perch/Perch";
import { PictureContext, WordPicture } from "@/components/word-picture";
import { isPictureKey, isPictureValue, photoToDataUrl, pictureFileProblem, pictureKey, readPictures } from "@/lib/picture";
import { nextSessionOrder, seedCount } from "@/lib/session-order";
import { Drill, Mode, Status, ProgressItem, ProgressMap, SavedView, SessionScore, SessionHistoryEntry, WordEdits } from "@/app/types";
import { EMPTY_SESSION_SCORE, COMPACT_ON_PHONES, AUTO_KEYBOARD, PERCH_ENABLED, ROUND_SIZE, WORD_PICTURES_ENABLED, SWIPE_COMMIT_PX, TEXT_MODES, WORD_BANK_BATCH } from "@/app/config";
import { sessionProgressLabel, sessionModeName, historyListName, kinds, stateLabel } from "@/lib/labels";
import { genderClass, label, hasPlural, pluralText, hasConjugation, conjugationText, germanAnswerText, defaultHint, isDefaultHint } from "@/lib/words";
import { required, state, answerMistakes, answerCorrect, answerAccuracySum, answerAccuracyCount, answerAccuracy } from "@/lib/progress";
import { parseStored, persistWithBackup, restoreProgress, restoreCustom, restoreRefreshSnapshots, restoreSortSnapshots, restorePracticeSnapshots, restoreSortQueues, restorePracticeQueues, restoreSessionScores, restoreSessionHistory } from "@/lib/storage";
import { hash, seededHash, practiceSessionKey, orderSessionKey, scoreSessionKey, renewOrderSeed, orderSeedFor } from "@/lib/session-keys";
import { builtInTip, memoryTip } from "@/lib/tips";
import { meaningForLocale, meaningAnswer, ukMeaningAnswer, meaningAnswerText } from "@/lib/meanings";
import { LocaleContext, localizeText, localizeNode } from "@/lib/localize";
import { playWord, playPlural } from "@/lib/speech";
const SessionFooterContext = createContext<HTMLElement | null>(null);
// In the focused session window, action buttons render into the fixed footer at the bottom.
function SessionFooter({ children }: { children: React.ReactNode }) {
  const el = useContext(SessionFooterContext);
  return el ? createPortal(children, el) : <>{children}</>;
}

export default function Home() {
  const [locale, setLocale] = useState<"en" | "uk">("en");
  const [progress, setProgress] = useState<ProgressMap>({});
  const [custom, setCustom] = useState<VocabWord[]>([]);
  const [wordEdits, setWordEdits] = useState<WordEdits>({});
  const [tips, setTips] = useState<Record<string, string>>({});
  const [hints, setHints] = useState<Record<string, string>>({});
  const hintsRef = useRef(hints);
  hintsRef.current = hints;
  const [newHint, setNewHint] = useState("");
  const [sessionOpen, setSessionOpen] = useState(false);
  // Sort new words rounds: the sorted count at which the last round break was dismissed
  // (or the session was opened), so the break shows once per round.
  const [roundAck, setRoundAck] = useState(0);
  const [animations, setAnimations] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("wortly-fx-v1");
      if (saved === "off") return false;
      if (saved === "on") return true;
      return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch {
      return true;
    }
  });
  // Separate switch for Wursti jumping around the page (Animations off still hides him too).
  const [perchOn, setPerchOn] = useState<boolean>(() => {
    try {
      return localStorage.getItem("wortly-perch-v1") !== "off";
    } catch {
      return true;
    }
  });
  const proxyRef = useRef<HTMLInputElement>(null);
  // iPhone only opens the keyboard from a tap. Focusing this hidden field inside the tap keeps the
  // keyboard up while the real field mounts, so the answer field can be focused without another tap.
  const holdKeyboard = () => {
    if (!AUTO_KEYBOARD || !question || !TEXT_MODES.includes(resolved)) return;
    proxyRef.current?.focus({ preventScroll: true });
  };
  // Tapping an article / helping-verb / speaker button must not close the keyboard: keep focus in the field.
  const ANSWER_BUTTONS =
    ".article-picker button, .past-helper button, .speak-in-word, .plural-speech-button, .conjugation-speech-button";
  const keepFocusDown = (e: React.MouseEvent) => {
    if (AUTO_KEYBOARD && (e.target as HTMLElement).closest(ANSWER_BUTTONS)) e.preventDefault();
  };
  const keepFieldFocus = (e: React.MouseEvent) => {
    if (!AUTO_KEYBOARD || !(e.target as HTMLElement).closest(ANSWER_BUTTONS)) return;
    const fields = Array.from(
      document.querySelectorAll<HTMLInputElement>(
        ".session-window .practice-card input:not([type=checkbox]):not([disabled])",
      ),
    );
    (fields.find((f) => !f.value) || fields[0])?.focus({ preventScroll: true });
  };
  const [streak, setStreak] = useState(0);
  const [streakBroke, setStreakBroke] = useState(false);
  const [cheer, setCheer] = useState(0);
  const [charRun, setCharRun] = useState(false);
  const exitingRef = useRef(false);
  const [footerEl, setFooterEl] = useState<HTMLDivElement | null>(null);
  const [ready, setReady] = useState(false);
  // First-run intro and guided tour (components/tutorial, lib/tutorial.ts). Never shown over an open session.
  const [tutorial, setTutorial] = useState<"intro" | "tour" | null>(null);
  const tourReturn = useRef<{ tab: string; mode: Mode } | null>(null);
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
  const [meaning, setMeaning] = useState("");
  const [recall, setRecall] = useState("");
  const [article, setArticle] = useState<Article | "">("");
  const [shakeId, setShakeId] = useState(0);
  const [shaking, setShaking] = useState(false);
  const [plural, setPlural] = useState("");
  const [conjugationAnswers, setConjugationAnswers] = useState<
    Partial<Record<ConjugationPerson, string>>
  >({});
  const [pastAuxiliary, setPastAuxiliary] = useState<"haben" | "sein" | "">("");
  const [pastParticiple, setPastParticiple] = useState("");
  const [pastAnswers, setPastAnswers] = useState<Partial<Record<ConjugationPerson, string>>>({});
  const [separableVerb, setSeparableVerb] = useState("");
  const [separablePrefix, setSeparablePrefix] = useState("");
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
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [visibleWordCount, setVisibleWordCount] = useState(WORD_BANK_BATCH);
  const [bankStatus, setBankStatus] = useState<Status | "all">("all");
  const [bankKind, setBankKind] = useState<WordKind | "all">("all");
  const [bankAccuracyMin, setBankAccuracyMin] = useState(0);
  const [bankAccuracyMax, setBankAccuracyMax] = useState(100);
  const [dialog, setDialog] = useState(false);
  const backupInputRef = useRef<HTMLInputElement>(null);
  const [editing, setEditing] = useState<VocabWord | null>(null);
  const [newKind, setNewKind] = useState<WordKind>("noun");
  const [newGerman, setNewGerman] = useState("");
  const [newMeaning, setNewMeaning] = useState("");
  const [newArticle, setNewArticle] = useState<Article>("der");
  const [newPlural, setNewPlural] = useState("");
  const [editPastParticiple, setEditPastParticiple] = useState("");
  const [editPastAuxiliary, setEditPastAuxiliary] = useState<"haben" | "sein">("haben");
  const [newTip, setNewTip] = useState("");
  const [editStatus, setEditStatus] = useState<Status>("new");
  // Own photos by word id; photoDraft: the dialog's unsaved choice (undefined = unchanged, null = remove).
  const [pictures, setPictures] = useState<Record<string, string>>({});
  const [photoDraft, setPhotoDraft] = useState<string | null | undefined>(undefined);
  const photoInputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const detected = browserLocale();
    setLocale(detected);
    document.documentElement.lang = detected;
    queueMicrotask(() => {
      try {
        setProgress(restoreProgress());
        setCustom(restoreCustom());
        setPictures(readPictures(localStorage));
        setWordEdits(
          parseStored<WordEdits>(
            localStorage.getItem("wortly-word-edits-v1"),
            {},
          ),
        );
        setTips(
          parseStored<Record<string, string>>(
            localStorage.getItem("wortly-tips-v2"),
            {},
          ),
        );
        setHints(
          parseStored<Record<string, string>>(
            localStorage.getItem("wortly-hints-v1"),
            {},
          ),
        );
        const saved = parseStored<Partial<SavedView>>(
          localStorage.getItem("wortly-view-v1"),
          {},
        );
        const savedTopic = TOPICS.includes(saved.topic as (typeof TOPICS)[number])
          ? saved.topic!
          : "All words";
        const savedMode = (
          ["learn", "meaning", "recall", "forms", "conjugation", "conjugation_irregular", "past", "separable", "smart", "refresh"] as Mode[]
        ).includes(saved.mode as Mode)
          ? saved.mode!
          : "learn";
        const savedFocus = (
          ["new", "learning", "needs", "known"] as (Status | "priority")[]
        ).includes(saved.focus as Status | "priority")
          ? saved.focus!
          : "learning";
        if (saved.tab === "practice" || saved.tab === "bank" || saved.tab === "history")
          setTab(saved.tab);
        setTopic(savedTopic);
        setMode(savedMode);
        if (savedMode === "learn") {
          setSessionIds(restoreSortQueues()[savedTopic] ?? null);
          setSessionDone(restoreSortSnapshots()[savedTopic] || []);
        } else if (savedMode !== "refresh") {
          const savedSessionKey = practiceSessionKey(
            savedMode,
            savedTopic,
            savedFocus,
          );
          setSessionIds(restorePracticeQueues()[savedSessionKey] ?? null);
          setSessionDone(
            restorePracticeSnapshots()[savedSessionKey] || [],
          );
        } else {
          setSessionIds(null);
          setSessionDone([]);
        }
        setFocus(savedFocus);
        const savedRefresh =
          savedMode === "refresh"
            ? restoreRefreshSnapshots()[savedTopic]
            : undefined;
        if (savedMode === "refresh") {
          const snapshot = savedRefresh;
          if (snapshot) {
            setRefreshIds(snapshot.ids);
            setRefreshTotal(snapshot.total);
            setRefreshRound(snapshot.round ?? 0);
          }
        }
        setSessionScore(
          restoreSessionScores()[
            scoreSessionKey(
              savedMode,
              savedTopic,
              savedFocus,
              savedRefresh?.round ?? 0,
            )
          ] || EMPTY_SESSION_SCORE,
        );
        setSessionHistory(restoreSessionHistory());
        setOrderSeed(
          orderSeedFor(
            orderSessionKey(
              savedMode,
              savedTopic,
              savedFocus,
              savedRefresh?.round ?? 0,
            ),
          ),
        );
        setReady(true);
        if (tutorialEntry(readTutorialState(localStorage)) === "intro") setTutorial("intro");
      } catch {
        toast.error(localizeText("Saved data could not be loaded safely. Nothing was overwritten.", locale));
      }
    });
  }, []);
  useEffect(() => {
    if (ready) persistWithBackup("wortly-progress-v4", progress);
  }, [progress, ready]);
  useEffect(() => {
    if (ready) persistWithBackup("wortly-custom-v3", custom);
  }, [custom, ready]);
  useEffect(() => {
    if (ready) persistWithBackup("wortly-word-edits-v1", wordEdits);
  }, [wordEdits, ready]);
  useEffect(() => {
    if (ready) localStorage.setItem("wortly-tips-v2", JSON.stringify(tips));
  }, [tips, ready]);
  useEffect(() => {
    if (ready) localStorage.setItem("wortly-hints-v1", JSON.stringify(hints));
  }, [hints, ready]);
  useEffect(() => {
    if (ready)
      localStorage.setItem(
        "wortly-view-v1",
        JSON.stringify({ tab, topic, mode, focus } satisfies SavedView),
      );
  }, [tab, topic, mode, focus, ready]);
  useEffect(() => {
    if (!ready) return;
    const scores = restoreSessionScores();
    scores[scoreSessionKey(mode, topic, focus, refreshRound)] = sessionScore;
    localStorage.setItem("wortly-session-scores-v1", JSON.stringify(scores));
  }, [ready, mode, topic, focus, refreshRound, sessionScore]);
  useEffect(() => {
    if (ready)
      persistWithBackup("wortly-session-history-v1", sessionHistory);
  }, [ready, sessionHistory]);
  useEffect(() => {
    if (!ready || mode !== "refresh" || refreshIds === null) return;
    const snapshots = restoreRefreshSnapshots();
    snapshots[topic] = {
      ids: refreshIds,
      total: refreshTotal,
      round: refreshRound,
    };
    localStorage.setItem(
      "wortly-refresh-sessions-v1",
      JSON.stringify(snapshots),
    );
  }, [ready, mode, topic, refreshIds, refreshTotal, refreshRound]);
  useEffect(() => {
    if (!ready || mode !== "learn") return;
    const snapshots = restoreSortSnapshots();
    snapshots[topic] = sessionDone;
    localStorage.setItem("wortly-sort-sessions-v1", JSON.stringify(snapshots));
  }, [ready, mode, topic, sessionDone]);
  useEffect(() => {
    if (!ready || mode !== "learn" || sessionIds === null) return;
    const queues = restoreSortQueues();
    queues[topic] = sessionIds;
    localStorage.setItem("wortly-sort-queues-v1", JSON.stringify(queues));
  }, [ready, mode, topic, sessionIds]);
  useEffect(() => {
    if (!ready || mode === "learn" || mode === "refresh") return;
    const snapshots = restorePracticeSnapshots();
    snapshots[practiceSessionKey(mode, topic, focus)] = sessionDone;
    localStorage.setItem(
      "wortly-practice-sessions-v1",
      JSON.stringify(snapshots),
    );
  }, [ready, mode, topic, focus, sessionDone]);
  useEffect(() => {
    if (
      !ready ||
      mode === "learn" ||
      mode === "refresh" ||
      sessionIds === null
    )
      return;
    const queues = restorePracticeQueues();
    queues[practiceSessionKey(mode, topic, focus)] = sessionIds;
    localStorage.setItem("wortly-practice-queues-v1", JSON.stringify(queues));
  }, [ready, mode, topic, focus, sessionIds]);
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
  const filtered = useMemo(() => {
    const q = clean(deferredSearch);
    const matchesAccuracy = (w: VocabWord) => {
      if (bankAccuracyMin === 0 && bankAccuracyMax === 100) return true;
      const accuracy = answerAccuracy(progress[w.id]);
      if (accuracy === null) return false;
      return accuracy >= bankAccuracyMin && accuracy <= bankAccuracyMax;
    };
    return topicWords.filter(
      (w) =>
        (bankStatus === "all" || state(w, progress[w.id]) === bankStatus) &&
        (bankKind === "all" || w.kind === bankKind) &&
        matchesAccuracy(w) &&
        (!q ||
          clean(
            `${label(w)} ${w.meaning} ${w.example || ""} ${w.kind}`,
          ).includes(q)),
    );
  }, [topicWords, deferredSearch, bankStatus, bankKind, bankAccuracyMin, bankAccuracyMax, progress]);
  const displayedWords = useMemo(
    () => filtered.slice(0, visibleWordCount),
    [filtered, visibleWordCount],
  );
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
  useEffect(() => {
    const shouldRestoreEmptySession =
      sessionIds !== null &&
      sessionIds.length === 0 &&
      eligiblePool.length > 0;
    if (
      !ready ||
      mode === "refresh" ||
      (sessionIds !== null && !shouldRestoreEmptySession)
    )
      return;
    const ids = eligiblePool.map((word) => word.id);
    const eligibleIds = new Set(ids);
    queueMicrotask(() => {
      setSessionIds((current) =>
        current === null || (current.length === 0 && ids.length > 0)
          ? ids
          : current,
      );
      setSessionDone((done) =>
        shouldRestoreEmptySession
          ? []
          : done.filter((id) => eligibleIds.has(id)),
      );
    });
  }, [ready, mode, sessionIds, eligiblePool, orderSeed]);
  const pool = useMemo(() => {
    if (mode === "refresh" || sessionIds === null) return eligiblePool;
    const byId = new Map(words.map((word) => [word.id, word]));
    return sessionIds.flatMap((id) => byId.get(id) || []);
  }, [mode, sessionIds, eligiblePool, words]);
  const queue = useMemo(() => {
    if (mode === "refresh" && refreshIds) {
      const byId = new Map(pool.map((word) => [word.id, word]));
      return refreshIds.flatMap((id) => byId.get(id) || []);
    }
    const completed = new Set(sessionDone);
    return pool.filter((word) => !completed.has(word.id));
  }, [mode, refreshIds, pool, sessionDone]);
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
  // When a Sort new words session opens, its top card nudges right and left once: a swipe hint.
  const [swipeDemoFor, setSwipeDemoFor] = useState<string | null>(null);
  useEffect(() => {
    setSwipeDemoFor(sessionOpen && mode === "learn" ? questionToken ?? null : null);
    // Only on opening; questionToken is read at that moment on purpose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionOpen, mode]);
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
  // Result shown: let the keyboard go. Next brings it back (holdKeyboard in the tap).
  useEffect(() => {
    if (!checked || !result) return;
    proxyRef.current?.blur();
    (document.activeElement as HTMLElement | null)?.blur?.();
  }, [checked, result]);
  // Ask the browser not to offer passwords/cards/addresses above the keyboard on answer fields.
  useEffect(() => {
    if (!sessionOpen) return;
    document.querySelectorAll<HTMLInputElement>(".session-window input, .kbd-proxy").forEach((el) => {
      el.setAttribute("autocomplete", "off");
      el.setAttribute("autocorrect", "off");
      el.setAttribute("autocapitalize", "off");
      el.setAttribute("data-lpignore", "true");
      el.setAttribute("data-1p-ignore", "true");
      el.setAttribute("data-form-type", "other");
      if (!el.name) el.name = "wortly-answer";
    });
  });
  // Focused session window: lock page scroll, follow the visual viewport (on-screen keyboard),
  // Esc closes, Enter moves on after an answer.
  useEffect(() => {
    if (!sessionOpen) return;
    const root = document.documentElement;
    const scrollY = window.scrollY;
    document.body.style.top = `${-scrollY}px`;
    root.classList.add("session-lock");
    const vv = window.visualViewport;
    let fullH = 0;
    const sync = () => {
      const h = vv ? vv.height : window.innerHeight;
      fullH = Math.max(fullH, h, window.innerHeight);
      root.style.setProperty("--vvh", `${h}px`);
      root.style.setProperty("--vvt", `${vv ? vv.offsetTop : 0}px`);
      root.style.setProperty("--fullh", `${fullH}px`);
      // Short window (on-screen keyboard open): compact layout and keep the focused field visible.
      const compactAlways = COMPACT_ON_PHONES && window.innerWidth <= 760;
      root.classList.toggle("session-short", compactAlways || h < fullH - 120 || h < 520);
      paintDebug();
      const active = document.activeElement as HTMLElement | null;
      if (active?.matches?.(".session-window .practice-card input"))
        requestAnimationFrame(() => active.scrollIntoView({ block: "nearest" }));
    };
    const onOrient = () => {
      fullH = 0;
      sync();
    };
    window.addEventListener("orientationchange", onOrient);
    // iOS slides the page when the keyboard opens/closes and reports it late: follow every frame for a moment.
    let trackUntil = 0;
    let trackRaf = 0;
    const track = () => {
      trackUntil = performance.now() + 700;
      if (trackRaf) return;
      const tick = () => {
        sync();
        trackRaf = performance.now() < trackUntil ? requestAnimationFrame(tick) : 0;
      };
      trackRaf = requestAnimationFrame(tick);
    };
    document.addEventListener("focusin", track);
    document.addEventListener("focusout", track);
    // ?debug=1 shows a small live panel with the numbers behind the layout.
    let dbg: HTMLDivElement | null = null;
    let lastTouch = "none";
    const debugOn = /[?&]debug=1/.test(window.location.search);
    const paintDebug = () => {
      if (!dbg) return;
      const card = document.querySelector<HTMLElement>(".session-window .practice-card");
      const head = document.querySelector<HTMLElement>(".session-window .session-header");
      const win = document.querySelector<HTMLElement>(".session-window");
      const wr = win?.getBoundingClientRect();
      dbg.textContent = [
        `vv h=${vv ? Math.round(vv.height) : "-"} top=${vv ? Math.round(vv.offsetTop) : "-"} inner=${window.innerHeight}`,
        `win top=${wr ? Math.round(wr.top) : "-"} h=${wr ? Math.round(wr.height) : "-"} scrollY=${Math.round(window.scrollY)}`,
        `head top=${head ? Math.round(head.getBoundingClientRect().top) : "-"}`,
        card ? `card st=${Math.round(card.scrollTop)} sh=${card.scrollHeight} ch=${card.clientHeight}` : "card none",
        `touch: ${lastTouch}`,
        `active: ${(document.activeElement as HTMLElement | null)?.className || document.activeElement?.tagName}`,
      ].join("\n");
    };
    if (debugOn) {
      dbg = document.createElement("div");
      dbg.setAttribute("style", "position:fixed;left:4px;top:4px;z-index:99999;pointer-events:none;background:rgba(0,0,0,.72);color:#9f9;font:10px/1.3 monospace;padding:4px 6px;border-radius:6px;white-space:pre;max-width:90vw");
      document.body.appendChild(dbg);
    }
    sync();
    vv?.addEventListener("resize", sync);
    vv?.addEventListener("scroll", sync);
    window.addEventListener("resize", sync);
    const onCardScroll = () => paintDebug();
    document.addEventListener("scroll", onCardScroll, { passive: true, capture: true });
    let hadResult = false;
    const onKeyCapture = (e: KeyboardEvent) => {
      hadResult = !!document.querySelector(".session-window [data-result]");
      if (e.key === "Escape" && !document.querySelector('[role="menu"],[role="listbox"],[role="dialog"]')) {
        setSessionOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || e.repeat || !hadResult) return;
      const t = e.target as HTMLElement | null;
      if (t && t.closest("button,[role=menuitem],a")) return;
      const next = document.querySelector<HTMLElement>(".session-window .result-actions > button:last-child");
      if (next) {
        e.preventDefault();
        next.click();
      }
    };
    // Nothing under the window may scroll (iPhone lets the page pan when the keyboard is up).
    // Touch scrolling is allowed only inside the card, and never chains out of it.
    let touchY = 0;
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (e: TouchEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target || e.touches.length !== 1) return;
      if (target.closest('[role="menu"],[role="listbox"],[role="dialog"]')) {
        lastTouch = "allowed (menu)";
        return;
      }
      const card = target.closest<HTMLElement>(".session-window .practice-card, .session-window > .empty-state");
      if (card && card.scrollHeight > card.clientHeight + 1) {
        const dy = e.touches[0].clientY - touchY;
        const atTop = card.scrollTop <= 0;
        const atBottom = card.scrollTop + card.clientHeight >= card.scrollHeight - 1;
        if (!((dy > 0 && atTop) || (dy < 0 && atBottom))) {
          lastTouch = `allowed (card scrolls, dy=${Math.round(dy)})`;
          paintDebug();
          return;
        }
        lastTouch = `BLOCKED at boundary (dy=${Math.round(dy)}, top=${atTop}, bottom=${atBottom})`;
      } else {
        lastTouch = card
          ? `BLOCKED (card not scrollable sh=${card.scrollHeight} ch=${card.clientHeight})`
          : `BLOCKED (not in card: ${target.className || target.tagName})`;
      }
      paintDebug();
      if (e.cancelable) e.preventDefault();
    };
    document.addEventListener("touchstart", onTouchStart, { passive: true });
    document.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("keydown", onKeyCapture, true);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("touchstart", onTouchStart);
      document.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("orientationchange", onOrient);
      document.removeEventListener("scroll", onCardScroll, true);
      document.removeEventListener("focusin", track);
      document.removeEventListener("focusout", track);
      if (trackRaf) cancelAnimationFrame(trackRaf);
      dbg?.remove();
      root.classList.remove("session-lock", "session-short");
      document.body.style.top = "";
      window.scrollTo(0, scrollY);
      root.style.removeProperty("--fullh");
      root.style.removeProperty("--vvh");
      root.style.removeProperty("--vvt");
      vv?.removeEventListener("resize", sync);
      vv?.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
      window.removeEventListener("keydown", onKeyCapture, true);
      window.removeEventListener("keydown", onKey);
    };
  }, [sessionOpen]);
  useEffect(() => {
    document.documentElement.classList.toggle("fx-off", !animations);
  }, [animations]);
  useEffect(() => {
    if (sessionOpen) return;
    setStreak(0);
    setStreakBroke(false);
    setCheer(0);
  }, [sessionOpen]);
  useEffect(() => {
    if (!sessionOpen || !question) return;
    const id = requestAnimationFrame(() => {
      const field = document.querySelector<HTMLElement>(
        ".session-window .practice-card input:not([type=checkbox]):not([disabled])",
      );
      field?.focus({ preventScroll: true });
      // A card without a text field (tap-only drills) lets the keyboard go.
      if (!field && document.activeElement === proxyRef.current) proxyRef.current?.blur();
      document.querySelector(".session-footer")?.scrollIntoView({ block: "nearest" });
    });
    return () => cancelAnimationFrame(id);
  }, [sessionOpen, question?.id, resolved]);
  useEffect(() => {
    if (!sessionOpen) proxyRef.current?.blur();
  }, [sessionOpen]);
  const reset = () => {
    setMeaning("");
    setRecall("");
    setArticle("");
    setPlural("");
    setConjugationAnswers({});
    setPastAuxiliary("");
    setPastParticiple("");
    setPastAnswers({});
    setSeparableVerb("");
    setSeparablePrefix("");
    setRevealed(false);
    setChecked(false);
    setResult(null);
  };
  const resetSession = () => {
    // Refresh known uses the round to rotate the exercise type per word.
    // Resetting the session must advance it too, not only reshuffle the words.
    const nextRound = mode === "refresh" ? refreshRound + 1 : refreshRound;
    // The seed counts restarts of this list; Smart mix rotates each word's exercise type with it.
    const nextSeed = renewOrderSeed(
      orderSessionKey(mode, topic, focus, nextRound),
      seedCount(orderSeed) + 1,
    );
    const shuffled = [...eligiblePool]
      .sort(
        (a, b) =>
          seededHash(nextSeed, a.id) - seededHash(nextSeed, b.id) ||
          hash(a.id) - hash(b.id),
      )
      .map((word) => word.id);
    // Never repeat the previous order: its first round goes last, no word keeps its place.
    const previousIds = mode === "refresh" ? refreshIds : sessionIds;
    const ids = nextSessionOrder(shuffled, previousIds, ROUND_SIZE);
    setOrderSeed(nextSeed);
    if (mode === "refresh") {
      setRefreshRound(nextRound);
      setRefreshIds(ids);
      setRefreshTotal(ids.length);
    } else {
      setSessionIds(ids);
    }
    setSessionDone([]);
    setSessionScore(EMPTY_SESSION_SCORE);
    setRoundAck(0);
    reset();
  };
  const restartRefresh = () => {
    const nextRound = refreshRound + 1;
    const nextSeed = orderSeedFor(
      orderSessionKey("refresh", topic, focus, nextRound),
      true,
    );
    const ids = [...pool]
      .sort(
        (a, b) =>
          seededHash(nextSeed, a.id) - seededHash(nextSeed, b.id) ||
          hash(a.id) - hash(b.id),
      )
      .map((word) => word.id);
    setOrderSeed(nextSeed);
    setRefreshRound(nextRound);
    setRefreshIds(ids);
    setRefreshTotal(ids.length);
    setSessionDone([]);
    setSessionScore(EMPTY_SESSION_SCORE);
    reset();
  };
  const chooseMode = (m: Mode) => {
    const snapshot = m === "refresh" ? restoreRefreshSnapshots()[topic] : null;
    const nextRound = snapshot?.round ?? 0;
    const nextSessionKey =
      m === "learn" || m === "refresh"
        ? null
        : practiceSessionKey(m, topic, focus);
    setMode(m);
    setSessionIds(
      m === "learn"
        ? restoreSortQueues()[topic] ?? null
        : m === "refresh"
          ? null
          : restorePracticeQueues()[nextSessionKey!] ?? null,
    );
    setSessionDone(
      m === "learn"
        ? restoreSortSnapshots()[topic] || []
        : m === "refresh"
          ? []
          : restorePracticeSnapshots()[nextSessionKey!] || [],
    );
    setSessionScore(
      restoreSessionScores()[scoreSessionKey(m, topic, focus, nextRound)] ||
        EMPTY_SESSION_SCORE,
    );
    setRefreshIds(snapshot?.ids ?? null);
    setRefreshTotal(snapshot?.total ?? 0);
    setRefreshRound(nextRound);
    setOrderSeed(
      orderSeedFor(orderSessionKey(m, topic, focus, nextRound)),
    );
    reset();
  };
  useEffect(() => {
    if (ready && mode === "refresh" && refreshIds === null)
      queueMicrotask(() => {
        const ids = pool.map((w) => w.id);
        setRefreshIds(ids);
        setRefreshTotal(ids.length);
      });
  }, [ready, mode, refreshIds, pool]);
  // When any word's status changes, saved sessions with nothing answered yet
  // are dropped, so they are built again from the current list.
  const statusSignature = useMemo(
    () => words.map((w) => `${w.id}:${state(w, progress[w.id])}`).join("|"),
    [words, progress],
  );
  const statusSignatureRef = useRef<string | null>(null);
  useEffect(() => {
    if (!ready) return;
    const previous = statusSignatureRef.current;
    statusSignatureRef.current = statusSignature;
    if (previous === null || previous === statusSignature) return;
    const currentKey =
      mode === "learn"
        ? topic
        : mode === "refresh"
          ? null
          : practiceSessionKey(mode, topic, focus);
    const sortQueues = restoreSortQueues();
    const sortDone = restoreSortSnapshots();
    for (const key of Object.keys(sortQueues))
      if (!(mode === "learn" && key === currentKey) && !sortDone[key]?.length)
        delete sortQueues[key];
    localStorage.setItem("wortly-sort-queues-v1", JSON.stringify(sortQueues));
    const practiceQueues = restorePracticeQueues();
    const practiceDone = restorePracticeSnapshots();
    for (const key of Object.keys(practiceQueues))
      if (
        !(mode !== "learn" && mode !== "refresh" && key === currentKey) &&
        !practiceDone[key]?.length
      )
        delete practiceQueues[key];
    localStorage.setItem(
      "wortly-practice-queues-v1",
      JSON.stringify(practiceQueues),
    );
    const refreshSnapshots = restoreRefreshSnapshots();
    for (const [key, snapshot] of Object.entries(refreshSnapshots))
      if (
        !(mode === "refresh" && key === topic) &&
        snapshot.ids.length >= snapshot.total
      )
        delete refreshSnapshots[key];
    localStorage.setItem(
      "wortly-refresh-sessions-v1",
      JSON.stringify(refreshSnapshots),
    );
    // The open list: reset only if it is not on screen and nothing was answered.
    if (sessionOpen) return;
    if (mode === "refresh") {
      if (refreshIds !== null && refreshIds.length >= refreshTotal) {
        const snapshots = restoreRefreshSnapshots();
        delete snapshots[topic];
        localStorage.setItem(
          "wortly-refresh-sessions-v1",
          JSON.stringify(snapshots),
        );
        setRefreshIds(null);
      }
    } else if (sessionIds !== null && sessionDone.length === 0) {
      const queues = mode === "learn" ? restoreSortQueues() : restorePracticeQueues();
      delete queues[currentKey!];
      localStorage.setItem(
        mode === "learn" ? "wortly-sort-queues-v1" : "wortly-practice-queues-v1",
        JSON.stringify(queues),
      );
      setSessionIds(null);
    }
    // Only a status change should trigger this; the rest is read as it is now.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, statusSignature]);
  const stage =(earned: number, possible: number) => {
    if (!question || checked) return;
    const old = progress[question.id] || { seen: 0, earned: 0, possible: 0 };
    const perfect = earned === possible;
    const nextProgress: ProgressMap = {
      ...progress,
      [question.id]: {
        ...old,
        seen: old.seen + 1,
        earned: old.earned + earned,
        possible: old.possible + possible,
        accuracySum: answerAccuracySum(old) + earned / possible,
        accuracyCount: answerAccuracyCount(old) + 1,
        statsVersion: 2,
        correct: answerCorrect(old) + (perfect ? 1 : 0),
        mistakes: answerMistakes(old) + (perfect ? 0 : 1),
        status: old.status ?? questionStatus,
        known: (old.status ?? questionStatus) === "known",
      },
    };
    setProgress(nextProgress);
    setSessionScore((score) => ({
      attempts: score.attempts + 1,
      correct: score.correct + (perfect ? 1 : 0),
      withErrors: score.withErrors + (perfect ? 0 : 1),
      accuracySum: score.accuracySum + earned / possible,
    }));
    setHistoryEvent((event) => event + 1);
    setStreak((s) => (perfect ? s + 1 : 0));
    setStreakBroke(!perfect && streak >= 2);
    if (perfect) setCheer((c) => c + 1);
    setResult({ earned, possible });
    setChecked(true);
    if (resolved === "forms" && hasPlural(question)) playPlural(question);
    else playWord(question);
    requestAnimationFrame(() => {
      const body = document.querySelector<HTMLElement>(".session-window .practice-card");
      if (body) {
        if (body.scrollHeight > body.clientHeight) {
          // Show the result card from its top; if card and buttons do not fit, keep the buttons (Next) in view.
          const res = body.querySelector<HTMLElement>("[data-result]");
          const actions = body.querySelector<HTMLElement>(".result-actions");
          const offset = (el: HTMLElement, edge: "top" | "bottom") =>
            el.getBoundingClientRect()[edge] - body.getBoundingClientRect().top + body.scrollTop;
          let top = res ? offset(res, "top") - 6 : body.scrollHeight;
          if (res && actions && offset(actions, "bottom") + 8 - top > body.clientHeight)
            top = offset(actions, "bottom") + 8 - body.clientHeight;
          body.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
        }
        return;
      }
      document
        .querySelector("[data-result]")
        ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  };
  const check = () => {
    if (!question) return;
    // An article is required before checking: shake the picker instead.
    const needsArticle = (resolved === "recall" && isNoun) || resolved === "forms";
    if (needsArticle && !article) {
      setShakeId((n) => n + 1);
      setShaking(true);
      window.setTimeout(() => setShaking(false), 450);
      return;
    }
    if (resolved === "meaning")
      stage(matchesMeaning(meaning, meaningAnswer(question), locale === "uk" ? ukMeaningAnswer(question) : "") ? 1 : 0, 1);
    else if (resolved === "recall")
      stage(
        (matchesGerman(recall, question) ? 1 : 0) +
          (isNoun && article === question.article ? 1 : 0),
        isNoun ? 2 : 1,
      );
    else if (resolved === "forms")
      stage(
        (article === question.article ? 1 : 0) +
          (matchesPlural(plural, question) ? 1 : 0),
        2,
      );
    else if (resolved === "conjugation")
      stage(
        conjugationRows.filter(([person, expected]) =>
          matchesConjugation(conjugationAnswers[person] || "", expected),
        ).length,
        conjugationRows.length,
      );
    else if (resolved === "past" && past?.kind === "perfekt")
      stage(
        (pastAuxiliary === past.auxiliary ? 1 : 0) +
        (matchesConjugation(pastParticiple, past.participle) ? 1 : 0),
        2,
      );
    else if (resolved === "past" && past?.kind === "preterite")
      stage(pastRows.filter(([person, expected]) => matchesConjugation(pastAnswers[person] || "", expected)).length, 6);
    else if (resolved === "separable" && separablePrompt)
      stage(
        (matchesConjugation(separableVerb, separablePrompt.verb) ? 1 : 0) +
          (matchesConjugation(separablePrefix, separablePrompt.prefix) ? 1 : 0),
        2,
      );
  };
  const advanceNow = (
    keepKnown = false,
    markKnown = false,
    moveToPractice = false,
  ) => {
    if (!question || !result) return;
    const drill = resolved as Drill;
    const perfect = result.earned === result.possible;
    setProgress((p) => {
      const old = p[question.id] || { seen: 0, earned: 0, possible: 0 };
      const nextStatus: Status = markKnown
        ? "known"
          : moveToPractice
            ? "needs"
            : keepKnown
              ? "known"
              : old.status ?? questionStatus;
      return {
        ...p,
        [question.id]: {
          ...old,
          status: nextStatus,
          known: nextStatus === "known",
          lastPerfect: perfect,
          passed: { ...old.passed, [drill]: perfect },
        },
      };
    });
    if (questionStatus === "known" && moveToPractice)
      toast.info(localizeText(`${label(question)} moved from Known to practice`, locale));
    if (mode === "refresh")
      setRefreshIds((ids) => ids?.filter((id) => id !== question.id) || []);
    else
      setSessionDone((ids) =>
        ids.includes(questionToken!) ? ids : [...ids, questionToken!],
      );
    setHistoryEvent((event) => event + 1);
    reset();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const addLearningNow = () => {
    if (!question) return;
    setProgress((p) => ({
      ...p,
      [question.id]: {
        ...(p[question.id] || { seen: 0, earned: 0, possible: 0 }),
        statsVersion: 2,
        status: "learning",
        known: false,
      },
    }));
    setSessionDone((ids) => [...ids, question.id]);
    setHistoryEvent((event) => event + 1);
    reset();
  };
  const skipNow = () => {
    if (question && result) {
      const drill = resolved as Drill;
      setProgress((p) => {
        const old = p[question.id] || { seen: 0, earned: 0, possible: 0 };
        const perfect = result.earned === result.possible;
        return {
          ...p,
          [question.id]: {
            ...old,
            status: old.status ?? questionStatus,
            known: (old.status ?? questionStatus) === "known",
            passed: { ...old.passed, [drill]: perfect },
          },
        };
      });
    }
    if (question && mode === "refresh")
      setRefreshIds((ids) => ids?.filter((id) => id !== question.id) || []);
    else if (question)
      setSessionDone((ids) =>
        ids.includes(questionToken!) ? ids : [...ids, questionToken!],
      );
    if (question) setHistoryEvent((event) => event + 1);
    reset();
  };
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
  // Sort new words: a deck of cards. Drag the top card right to add the word to learning,
  // left to skip it; the buttons fly the card the same way. The next card waits underneath
  // and grows into place as the top one moves (CSS var --p on .sort-deck, 0..1).
  // Vertical drags are left to the card's own scrolling.
  const swipeRef = useRef<{
    id: number; x: number; y: number; active: boolean; lastX: number; lastT: number; vx: number;
  } | null>(null);
  const deckOf = (card: HTMLElement) => card.closest<HTMLElement>(".sort-deck");
  const setSwipeOffset = (card: HTMLElement, dx: number) => {
    card.style.transform = `translateX(${dx}px) rotate(${dx / 22}deg)`;
    const strength = Math.min(1, Math.abs(dx) / SWIPE_COMMIT_PX);
    card.style.setProperty("--swipe-add", String(dx > 0 ? strength : 0));
    card.style.setProperty("--swipe-skip", String(dx < 0 ? strength : 0));
    deckOf(card)?.style.setProperty("--p", String(strength));
  };
  const resetSwipe = (card: HTMLElement) => {
    const deck = deckOf(card);
    deck?.classList.remove("dragging");
    card.style.transition = "transform .25s cubic-bezier(.2,.9,.3,1.2)";
    card.style.transform = "";
    card.style.setProperty("--swipe-add", "0");
    card.style.setProperty("--swipe-skip", "0");
    deck?.style.setProperty("--p", "0");
    window.setTimeout(() => {
      card.style.transition = "";
      card.classList.remove("swiping");
    }, 260);
  };
  const flyCard = (dir: "right" | "left", card?: HTMLElement | null) => {
    if (exitingRef.current) return;
    const act = dir === "right" ? addLearningNow : skipNow;
    card ??= document.querySelector<HTMLElement>(".session-window .sort-deck > .practice-card.swipeable");
    const deck = card ? deckOf(card) : null;
    if (!animations || !card || !deck) {
      act();
      return;
    }
    exitingRef.current = true;
    deck.classList.remove("dragging");
    card.classList.add("swiping", "flying");
    const sign = dir === "right" ? 1 : -1;
    card.style.transition = "transform .24s ease-in, opacity .24s ease-in";
    card.style.transform = `translateX(${sign * Math.max(window.innerWidth, 480)}px) rotate(${sign * 18}deg)`;
    card.style.opacity = "0";
    card.style.setProperty(dir === "right" ? "--swipe-add" : "--swipe-skip", "1");
    deck.style.setProperty("--p", "1");
    window.setTimeout(() => {
      exitingRef.current = false;
      // Swap the cards in this same frame: the old "next" card is already full size,
      // so the new top card appears exactly where it was.
      flushSync(act);
      deck.style.setProperty("--p", "0");
    }, 240);
  };
  const swipeHandlers = {
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      if (exitingRef.current || (e.pointerType === "mouse" && e.button !== 0)) return;
      swipeRef.current = {
        id: e.pointerId, x: e.clientX, y: e.clientY, active: false,
        lastX: e.clientX, lastT: e.timeStamp, vx: 0,
      };
    },
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      const s = swipeRef.current;
      if (!s || s.id !== e.pointerId) return;
      const card = e.currentTarget;
      const dx = e.clientX - s.x;
      const dy = e.clientY - s.y;
      if (!s.active) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
          swipeRef.current = null;
          return;
        }
        if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
        s.active = true;
        card.classList.add("swiping");
        card.style.transition = "";
        deckOf(card)?.classList.add("dragging");
        try {
          card.setPointerCapture(e.pointerId);
        } catch {}
      }
      const dt = e.timeStamp - s.lastT;
      if (dt > 0) s.vx = 0.7 * ((e.clientX - s.lastX) / dt) + 0.3 * s.vx;
      s.lastX = e.clientX;
      s.lastT = e.timeStamp;
      setSwipeOffset(card, dx);
    },
    onPointerUp: (e: React.PointerEvent<HTMLElement>) => {
      const s = swipeRef.current;
      if (!s || s.id !== e.pointerId) return;
      swipeRef.current = null;
      if (!s.active) return;
      const card = e.currentTarget;
      const dx = e.clientX - s.x;
      // A far drag, or a quick flick in one direction, counts as a swipe.
      const flick = Math.abs(s.vx) > 0.6 && Math.abs(dx) > 30 && Math.sign(s.vx) === Math.sign(dx);
      if (Math.abs(dx) >= SWIPE_COMMIT_PX || flick) flyCard(dx > 0 ? "right" : "left", card);
      else resetSwipe(card);
    },
    onPointerCancel: (e: React.PointerEvent<HTMLElement>) => {
      const s = swipeRef.current;
      if (!s || s.id !== e.pointerId) return;
      swipeRef.current = null;
      if (s.active) resetSwipe(e.currentTarget);
    },
  };
  const speak = (w: VocabWord) => playWord(w);
  const downloadBackup = async () => {
    const filename = `wortly-backup-${new Date().toISOString().slice(0, 10)}.json`;
    try {
      const dl = await (window as any).claude?.use?.("downloads");
      if (dl) {
        await dl.save({ filename, data: JSON.stringify(createBackupPayload(), null, 2) });
        toast.success(localizeText("Backup downloaded", locale));
        return;
      }
    } catch {}
    const blob = new Blob([JSON.stringify(createBackupPayload(), null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `wortly-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(localizeText("Backup downloaded", locale));
  };
  const importBackup = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const parsed: unknown = JSON.parse(await file.text());
      if (!isBackupPayload(parsed)) throw new Error("Invalid backup");
      // Photos are left out of the safety copy (too big for it); restore below never deletes a photo.
      const safety = createBackupPayload();
      for (const key of Object.keys(safety.data)) if (isPictureKey(key)) delete safety.data[key];
      localStorage.setItem("wortly-pre-import-backup-v1", JSON.stringify(safety));
      DATA_KEYS.forEach((key) => {
        const value = parsed.data[key];
        if (typeof value === "string") localStorage.setItem(key, value);
        else localStorage.removeItem(key);
      });
      // Photos in the backup are added (or replace the same word's photo); others stay.
      for (const [key, value] of Object.entries(parsed.data)) {
        if (isPictureKey(key) && isPictureValue(value)) localStorage.setItem(key, value);
      }
      toast.success(localizeText("Backup restored. Reloading…", locale));
      // Make sure the restored data reaches the cloud copy before reloading,
      // otherwise the old cloud copy would be loaded back over it.
      try { await (window as any).__wortlyFlush?.(); } catch {}
      window.setTimeout(() => window.location.reload(), 350);
    } catch {
      toast.error(localizeText("That file is not a valid Wortly backup", locale));
    }
  };
  const openEdit = useCallback((w: VocabWord, itemProgress?: ProgressItem, personalTip?: string) => {
    setEditing(w);
    setNewKind(w.kind);
    setNewGerman(w.german);
    setNewMeaning(w.meaning);
    setNewArticle(w.article || "der");
    setNewPlural(w.plural === "—" ? "" : w.plural || "");
    setEditPastParticiple(w.past?.kind === "perfekt" ? w.past.participle : "");
    setEditPastAuxiliary(w.past?.kind === "perfekt" ? w.past.auxiliary : "haben");
    setNewTip(personalTip || w.family || "");
    setNewHint(hintsRef.current[w.id] || defaultHint(w.id, locale));
    setEditStatus(state(w, itemProgress));
    setPhotoDraft(undefined);
    setDialog(true);
  }, [locale]);
  const save = (e: FormEvent) => {
    e.preventDefault();
    let photoSaved = true;
    if (editing) {
      const editedWord: VocabWord = {
        ...editing,
        kind: newKind,
        german: newGerman.trim(),
        meaning: newMeaning.trim(),
        article: newKind === "noun" ? newArticle : undefined,
        plural: newKind === "noun" ? newPlural.trim() || "—" : undefined,
        past: newKind === "verb"
          ? editPastParticiple.trim()
            ? { kind: "perfekt", auxiliary: editPastAuxiliary, participle: editPastParticiple.trim() }
            : editing.past?.kind === "preterite" ? editing.past : undefined
          : undefined,
      };
      setWordEdits((edits) => ({
        ...edits,
        [editing.id]: {
          kind: editedWord.kind,
          german: editedWord.german,
          meaning: editedWord.meaning,
          article: editedWord.article,
          plural: editedWord.plural,
          past: editedWord.past,
        },
      }));
      setTips((t) => ({ ...t, [editing.id]: newTip }));
      setHints((h) => {
        const { [editing.id]: _old, ...rest } = h;
        // An unchanged built-in hint is not saved as a personal one.
        return newHint.trim() && !isDefaultHint(editing.id, newHint.trim()) ? { ...rest, [editing.id]: newHint.trim() } : rest;
      });
      setProgress((p) => {
        const old = p[editing.id] || { seen: 0, earned: 0, possible: 0 };
        if (editStatus === state(editing, old)) return p;
        return {
          ...p,
          [editing.id]:
            editStatus === "new"
              ? { ...old, status: "new", known: false }
              : editStatus === "known"
                ? {
                    ...old,
                    statsVersion: 2,
                    status: "known",
                    known: true,
                    lastPerfect: true,
                    passed: {
                      ...old.passed,
                      ...Object.fromEntries(
                        required(editedWord).map((drill) => [drill, true]),
                      ),
                    },
                  }
                : {
                    ...old,
                    statsVersion: 2,
                    status: editStatus,
                    known: false,
                    lastPerfect: editStatus !== "needs",
                  },
        };
      });
      photoSaved = savePhoto(editing.id);
    } else {
      const w: VocabWord = {
        id: `custom-${Date.now()}`,
        kind: newKind,
        german: newGerman.trim(),
        meaning: newMeaning.trim(),
        topic: "My words",
        custom: true,
        family: newTip || undefined,
        ...(newKind === "noun"
          ? { article: newArticle, plural: newPlural || "—" }
          : {}),
        ...(newKind === "verb" && editPastParticiple.trim()
          ? { past: { kind: "perfekt" as const, auxiliary: editPastAuxiliary, participle: editPastParticiple.trim() } }
          : {}),
      };
      setCustom((c) => [w, ...c]);
      if (newHint.trim()) setHints((h) => ({ ...h, [w.id]: newHint.trim() }));
      photoSaved = savePhoto(w.id);
    }
    setDialog(false);
    // When the photo did not fit, the word is saved without it and only the error toast shows.
    if (photoSaved) toast.success(localizeText("Saved", locale));
  };
  // Writes the dialog's photo choice under the word's own key. false (and a toast) if storage is full;
  // the word itself is saved anyway, without the new photo.
  const savePhoto = (wordId: string): boolean => {
    const draft = photoDraft;
    if (draft === undefined) return true;
    try {
      if (draft) localStorage.setItem(pictureKey(wordId), draft);
      else localStorage.removeItem(pictureKey(wordId));
    } catch {
      toast.error(localizeText("Not enough space for this photo", locale));
      setPhotoDraft(undefined);
      return false;
    }
    setPictures((current) => {
      const { [wordId]: _old, ...rest } = current;
      return draft ? { ...rest, [wordId]: draft } : rest;
    });
    setPhotoDraft(undefined);
    return true;
  };
  const choosePhoto = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const problem = pictureFileProblem(file);
    if (problem) {
      toast.error(localizeText(problem === "size" ? "This photo is too large" : "Please choose a photo", locale));
      return;
    }
    try {
      setPhotoDraft(await photoToDataUrl(file));
    } catch {
      toast.error(localizeText("This photo could not be opened", locale));
    }
  };
  const copyFiltered = async () => {
    const text = filtered
      .map(
        (w, i) =>
          `${i + 1}. ${label(w)} — ${w.meaning}${w.kind === "noun" ? ` · plural: ${pluralText(w)}` : hasConjugation(w) ? ` · forms: ${conjugationText(w)}` : ""}`,
      )
      .join("\n");
    if (!text) return toast.error(localizeText("No words match these filters", locale));
    await navigator.clipboard.writeText(text);
    toast.success(localizeText(`${filtered.length} words copied`, locale));
  };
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
  const sessionTotal =
    mode === "refresh" ? refreshTotal : pool.length;
  const sessionCompleted =
    mode === "refresh"
      ? Math.max(0, sessionTotal - queue.length)
      : Math.max(0, sessionTotal - queue.length);
  const sessionProgress = sessionTotal
    ? (sessionCompleted / sessionTotal) * 100
    : 0;
  const inRounds = sessionTotal > ROUND_SIZE;
  const roundBreak =
    inRounds &&
    sessionOpen &&
    Boolean(question) &&
    sessionCompleted > 0 &&
    sessionCompleted % ROUND_SIZE === 0 &&
    roundAck !== sessionCompleted;
  const roundStart = !inRounds
    ? 0
    : roundBreak
      ? sessionCompleted - ROUND_SIZE
      : Math.floor(sessionCompleted / ROUND_SIZE) * ROUND_SIZE;
  const roundTotal = inRounds
    ? Math.min(ROUND_SIZE, sessionTotal - roundStart)
    : sessionTotal;
  const roundCompleted = sessionCompleted - roundStart;
  const roundNumber = Math.floor(roundStart / ROUND_SIZE) + 1;
  const roundCount = Math.ceil(sessionTotal / ROUND_SIZE);
  const roundProgress = roundTotal ? (roundCompleted / roundTotal) * 100 : 0;
  // Practice and Refresh rounds: the session score (cumulative) at the end of each round, saved inside
  // wortly-session-scores-v1 under "<score key>|<order seed>|round:<n>". A new run of the list gets a new
  // seed, so old marks never mix in; marks of the same list with another seed are pruned on write.
  const scoreKeyNow = scoreSessionKey(mode, topic, focus, refreshRound);
  const roundMarkPrefix = `${scoreKeyNow}|${orderSeed}|round:`;
  const [roundMarks, setRoundMarks] = useState<{ prefix: string; marks: Record<number, SessionScore> }>({ prefix: "", marks: {} });
  const marks = roundMarks.prefix === roundMarkPrefix ? roundMarks.marks : null;
  useEffect(() => {
    if (!ready || marks) return;
    const loaded: Record<number, SessionScore> = {};
    for (const [key, value] of Object.entries(restoreSessionScores()))
      if (key.startsWith(roundMarkPrefix)) loaded[Number(key.slice(roundMarkPrefix.length))] = value;
    setRoundMarks({ prefix: roundMarkPrefix, marks: loaded });
  }, [ready, marks, roundMarkPrefix]);
  useEffect(() => {
    if (!ready || !roundBreak || mode === "learn" || !marks) return;
    const saved = marks[roundNumber];
    if (saved && JSON.stringify(saved) === JSON.stringify(sessionScore)) return;
    setRoundMarks({ prefix: roundMarkPrefix, marks: { ...marks, [roundNumber]: sessionScore } });
    try {
      const scores = restoreSessionScores();
      for (const key of Object.keys(scores))
        if (key.startsWith(`${scoreKeyNow}|`) && !key.startsWith(roundMarkPrefix)) delete scores[key];
      scores[`${roundMarkPrefix}${roundNumber}`] = sessionScore;
      localStorage.setItem("wortly-session-scores-v1", JSON.stringify(scores));
    } catch { /* Stats per round are a convenience; the session itself is saved elsewhere. */ }
  }, [ready, roundBreak, mode, marks, roundNumber, sessionScore, roundMarkPrefix, scoreKeyNow]);
  const scoreBetween = (end: SessionScore, start: SessionScore): SessionScore => ({
    attempts: end.attempts - start.attempts,
    correct: end.correct - start.correct,
    withErrors: end.withErrors - start.withErrors,
    accuracySum: end.accuracySum - start.accuracySum,
  });
  // Score of round n (1-based) on its break screen; null when the mark it starts from is missing
  // (a session started before rounds).
  const roundScore = (n: number): SessionScore | null => {
    const start = n === 1 ? EMPTY_SESSION_SCORE : marks?.[n - 1];
    return start ? scoreBetween(sessionScore, start) : null;
  };
  // Sort new words: words added / skipped in a slice of the sorted list.
  const sortedIds = useMemo(() => {
    if (mode !== "learn") return [];
    const inPool = new Set(pool.map((word) => word.id));
    return sessionDone.filter((id) => inPool.has(id));
  }, [mode, pool, sessionDone]);
  const sortCounts = (from: number, to: number) => {
    const byId = new Map(pool.map((word) => [word.id, word]));
    const ids = sortedIds.slice(from, to);
    const added = ids.filter((id) => {
      const word = byId.get(id);
      return word && state(word, progress[id]) !== "new";
    }).length;
    return { added, skipped: ids.length - added };
  };
  // The break screen has no field: after Next round, put the cursor back in the card's first field.
  useEffect(() => {
    if (!sessionOpen || roundBreak || !question) return;
    const id = requestAnimationFrame(() => {
      if (document.activeElement !== proxyRef.current) return;
      document
        .querySelector<HTMLElement>(".session-window .practice-card input:not([type=checkbox]):not([disabled])")
        ?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(id);
  }, [roundBreak]); // eslint-disable-line react-hooks/exhaustive-deps
  // The break screen has nothing to type: let the keyboard go.
  useEffect(() => {
    if (!roundBreak) return;
    proxyRef.current?.blur();
    (document.activeElement as HTMLElement | null)?.blur?.();
  }, [roundBreak]);
  const openSession = () => {
    setRoundAck(sessionCompleted);
    setSessionOpen(true);
  };
  const showComplete =
    !question &&
    ((mode === "refresh" && refreshTotal > 0) || (pool.length > 0 && focusedQueue.length === 0));
  // Nothing to type on the complete screen: let the keyboard go.
  useEffect(() => {
    if (!showComplete) return;
    const active = document.activeElement as HTMLElement | null;
    if (active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA" || active.classList.contains("kbd-proxy")))
      active.blur();
    proxyRef.current?.blur();
  }, [showComplete]);
  useEffect(() => {
    if (!sessionOpen) return;
    setCharRun(true);
    const t = window.setTimeout(() => setCharRun(false), 900);
    return () => window.clearTimeout(t);
  }, [sessionCompleted, sessionOpen]);
  useEffect(() => {
    if (!ready || historyEvent === lastHistoryEvent.current) return;
    lastHistoryEvent.current = historyEvent;
    if (!sessionTotal || (!sessionCompleted && !sessionScore.attempts)) return;
    const id = `${orderSessionKey(mode, topic, focus, refreshRound)}:${orderSeed}`;
    const now = new Date().toISOString();
    setSessionHistory((entries) => {
      const previous = entries.find((entry) => entry.id === id);
      const next: SessionHistoryEntry = {
        id,
        mode,
        topic,
        focus,
        startedAt: previous?.startedAt || now,
        updatedAt: now,
        completed: sessionCompleted,
        total: sessionTotal,
        score: sessionScore,
      };
      return [next, ...entries.filter((entry) => entry.id !== id)];
    });
  }, [ready, historyEvent, mode, topic, focus, refreshRound, orderSeed, sessionCompleted, sessionTotal, sessionScore]);
  const selectTopic = (nextTopic: string) => {
    setTopic(nextTopic);
    setCategoryOpen(false);
    setVisibleWordCount(WORD_BANK_BATCH);
    const snapshot =
      mode === "refresh" ? restoreRefreshSnapshots()[nextTopic] : null;
    setRefreshIds(snapshot?.ids ?? null);
    setRefreshTotal(snapshot?.total ?? 0);
    const nextRound = snapshot?.round ?? 0;
    setRefreshRound(nextRound);
    setOrderSeed(
      orderSeedFor(orderSessionKey(mode, nextTopic, focus, nextRound)),
    );
    const nextSessionKey =
      mode === "learn" || mode === "refresh"
        ? null
        : practiceSessionKey(mode, nextTopic, focus);
    setSessionIds(
      mode === "learn"
        ? restoreSortQueues()[nextTopic] ?? null
        : mode === "refresh"
          ? null
          : restorePracticeQueues()[nextSessionKey!] ?? null,
    );
    setSessionDone(
      mode === "learn"
        ? restoreSortSnapshots()[nextTopic] || []
        : mode === "refresh"
          ? []
          : restorePracticeSnapshots()[nextSessionKey!] || [],
    );
    setSessionScore(
      restoreSessionScores()[
        scoreSessionKey(mode, nextTopic, focus, nextRound)
      ] || EMPTY_SESSION_SCORE,
    );
    reset();
  };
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
  const startTour = () => {
    tourReturn.current = { tab, mode };
    setTutorial("tour");
  };
  const enterTourStep = (step: TourStep) => {
    if (step.before?.tab) setTab(step.before.tab);
    if (step.before?.mode && step.before.mode !== mode) chooseMode(step.before.mode);
  };
  const closeTour = (how: "skip" | "finish" | "sort") => {
    writeTutorialState(localStorage, how === "skip" ? "skipped" : "done");
    setTutorial(null);
    const back = tourReturn.current;
    tourReturn.current = null;
    if (how === "sort") {
      setTab("practice");
      if (mode !== "learn") chooseMode("learn");
    } else if (back) {
      setTab(back.tab);
      if (back.mode !== mode) chooseMode(back.mode);
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  };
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
      <header className="app-header">
        <div className="brand">
          <span>W</span>
          <div>
            <strong>Wortly</strong>
            <small>Goethe A1 memory trainer</small>
          </div>
        </div>
        <div className="status-summary">
          <b>{counts.new}</b> new <b>{counts.learning}</b> learning <b>{counts.needs}</b> need practice{" "}
          <b>{counts.known}</b> known
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              className="header-backup-button"
              aria-label="Settings"
              data-tour="settings"
            >
              <Settings size={16} /> Settings
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="practice-word-menu">
            <DropdownMenuLabel>Language</DropdownMenuLabel>
            <DropdownMenuItem onSelect={() => changeLocale("en")}>
              <Check style={{ visibility: locale === "en" ? "visible" : "hidden" }} /> English
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => changeLocale("uk")}>
              <Check style={{ visibility: locale === "uk" ? "visible" : "hidden" }} /> Українська
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={() => {
                const next = !animations;
                setAnimations(next);
                try { localStorage.setItem("wortly-fx-v1", next ? "on" : "off"); } catch {}
              }}
            >
              <Check style={{ visibility: animations ? "visible" : "hidden" }} /> Animations
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={!animations}
              onSelect={() => {
                const next = !perchOn;
                setPerchOn(next);
                try { localStorage.setItem("wortly-perch-v1", next ? "on" : "off"); } catch {}
              }}
            >
              <Check style={{ visibility: perchOn ? "visible" : "hidden" }} /> Wursti jumps around
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => {
                // Start after the menu has closed and returned focus to the gear button.
                if (sessionOpen) return;
                requestAnimationFrame(() => setTutorial("intro"));
              }}
            >
              <GraduationCap /> Show tutorial
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>Data safety</DropdownMenuLabel>
            <DropdownMenuItem onSelect={downloadBackup}>
              <Download /> Download backup
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => backupInputRef.current?.click()}>
              <Upload /> Restore backup
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <input
          ref={backupInputRef}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          onChange={importBackup}
          aria-label="Restore Wortly backup file"
        />
        <Button
          data-tour="add-word"
          onClick={() => {
            setEditing(null);
            setNewKind("noun");
            setNewGerman("");
            setNewMeaning("");
            setNewArticle("der");
            setNewPlural("");
            setEditPastParticiple("");
            setEditPastAuxiliary("haben");
            setNewTip("");
            setNewHint("");
            setPhotoDraft(undefined);
            setDialog(true);
          }}
        >
          <Plus size={16} /> Add word
        </Button>
      </header>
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
          <section className="bank">
            <div className="bank-toolbar" data-tour="bank-toolbar" data-perch-home>
              <div>
                <span className="eyebrow">{topic}</span>
                <h2>{filtered.length} matching words</h2>
              </div>
              <label>
                <Search size={17} />
                <input
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setVisibleWordCount(WORD_BANK_BATCH);
                  }}
                  placeholder="Search word, meaning, or example"
                />
              </label>
              <Select
                value={bankStatus}
                onValueChange={(value) => {
                  setBankStatus(value as Status | "all");
                  setVisibleWordCount(WORD_BANK_BATCH);
                }}
              >
                <SelectTrigger
                  className="bank-filter"
                  aria-label="Filter word bank by status"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  <SelectItem value="new">New</SelectItem>
                  <SelectItem value="learning">Learning</SelectItem>
                  <SelectItem value="needs">Needs practice</SelectItem>
                  <SelectItem value="known">Known</SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={bankKind}
                onValueChange={(value) => {
                  setBankKind(value as WordKind | "all");
                  setVisibleWordCount(WORD_BANK_BATCH);
                }}
              >
                <SelectTrigger
                  className="bank-filter"
                  aria-label="Filter word bank by type"
                >
                  <SelectValue placeholder="All types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All types</SelectItem>
                  {kinds.map((kind) => (
                    <SelectItem value={kind.value} key={kind.value}>
                      {kind.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <AccuracyRangeFilter
                key={`${bankAccuracyMin}-${bankAccuracyMax}`}
                min={bankAccuracyMin}
                max={bankAccuracyMax}
                onCommit={(min, max) => {
                  setBankAccuracyMin(min);
                  setBankAccuracyMax(max);
                  setVisibleWordCount(WORD_BANK_BATCH);
                }}
              />
              {(search || bankStatus !== "all" || bankKind !== "all" || bankAccuracyMin !== 0 || bankAccuracyMax !== 100) && (
                <Button
                  variant="ghost"
                  className="clear-bank-filters"
                  onClick={() => {
                    setSearch("");
                    setBankStatus("all");
                    setBankKind("all");
                    setBankAccuracyMin(0);
                    setBankAccuracyMax(100);
                    setVisibleWordCount(WORD_BANK_BATCH);
                  }}
                >
                  <X size={15} /> Clear filters
                </Button>
              )}
              <Button variant="outline" onClick={copyFiltered}>
                <Copy size={16} />
                Copy list ({filtered.length})
              </Button>
            </div>
            <section className="bank-stats" data-tour="bank-stats" aria-label={`${topic} learning stats`}>
              <div className="bank-stats-head">
                <div>
                  <span className="eyebrow">Your progress</span>
                  <strong>
                    {topic === "All words" ? "Overall learning stats" : `${topic} stats`}
                  </strong>
                </div>
                <div className="bank-stats-actions">
                  <span>{bankLearningStats.studied} / {topicWords.length} studied</span>
                  <Button variant="outline" onClick={() => setTab("history")}>
                    <Clock3 size={16} /> View history
                  </Button>
                </div>
              </div>
              <Progress
                value={
                  topicWords.length
                    ? (bankLearningStats.studied / topicWords.length) * 100
                    : 0
                }
              />
              <div className="bank-stat-grid">
                <div className="status-known">
                  <strong>{bankCounts.known}</strong>
                  <span>Known</span>
                </div>
                <div className="status-learning">
                  <strong>{bankCounts.learning}</strong>
                  <span>Learning</span>
                </div>
                <div className="status-needs">
                  <strong>{bankCounts.needs}</strong>
                  <span>Needs practice</span>
                </div>
                <div className="status-new">
                  <strong>{bankCounts.new}</strong>
                  <span>New</span>
                </div>
                <div>
                  <strong>{bankLearningStats.answers}</strong>
                  <span>Answers</span>
                </div>
                <div>
                  <strong>{bankLearningStats.accuracy}%</strong>
                  <span>Accuracy</span>
                </div>
              </div>
            </section>
            <WordBankGrid
              words={displayedWords}
              progress={progress}
              tips={tips}
              onEdit={openEdit}
              onChangeStatus={changeWordStatus}
            />
            {displayedWords.length < filtered.length && (
              <div className="load-more-words">
                <small>
                  Showing {displayedWords.length} of {filtered.length}
                </small>
                <Button
                  variant="outline"
                  onClick={() =>
                    setVisibleWordCount((count) => count + WORD_BANK_BATCH)
                  }
                >
                  Show more
                </Button>
              </div>
            )}
          </section>
        </TabsContent>
      </Tabs>
      )}
      <Dialog open={dialog} onOpenChange={setDialog}>
        <DialogContent className="word-dialog editable-word-dialog" showCloseButton={false}>
          <div className="word-dialog-bar">
            <DialogTitle>
              {editing ? "Edit word" : "Add your own A1 word"}
            </DialogTitle>
            <DialogClose asChild>
              <button type="button" className="word-dialog-close" aria-label="Close">
                <X size={18} strokeWidth={2.8} />
                <span>Close</span>
              </button>
            </DialogClose>
          </div>
          <DialogDescription className="word-dialog-desc">
            {editing
              ? "Update the word, its forms, meaning, status, or memory tip."
              : "Add nouns, verbs, phrases, or any word you need."}
          </DialogDescription>
          <form className="word-form" onSubmit={save}>
            {editing && (
              <>
                <WordTitle word={editing} />
                <label>
                  Status
                  <Select
                    value={editStatus}
                    onValueChange={(v) => setEditStatus(v as Status)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(["new", "learning", "needs", "known"] as Status[]).map(
                        (s) => (
                          <SelectItem value={s} key={s}>
                            {stateLabel[s]}
                          </SelectItem>
                        ),
                      )}
                    </SelectContent>
                  </Select>
                </label>
              </>
            )}
            <label>
              Word type
              <Select
                value={newKind}
                onValueChange={(v) => setNewKind(v as WordKind)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {kinds.map((k) => (
                    <SelectItem key={k.value} value={k.value}>
                      {k.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </label>
            {newKind === "noun" && (
              <label>
                Article
                <Select
                  value={newArticle}
                  onValueChange={(v) => setNewArticle(v as Article)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(["der", "die", "das"] as Article[]).map((a) => (
                      <SelectItem value={a} key={a}>
                        {a}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </label>
            )}
            <label>
              German
              <input
                required
                value={newGerman}
                onChange={(e) => setNewGerman(e.target.value)}
                placeholder={newKind === "verb" ? "anfangen" : "Wohnung"}
              />
            </label>
            {newKind === "noun" && (
              <label>
                Plural
                <input
                  value={newPlural}
                  onChange={(e) => setNewPlural(e.target.value)}
                  placeholder="Wohnungen"
                />
              </label>
            )}
            {newKind === "verb" && (!editing || editing.past?.kind !== "preterite") && (
              <>
                <label>
                  Past participle (optional)
                  <input
                    value={editPastParticiple}
                    onChange={(e) => setEditPastParticiple(e.target.value)}
                    placeholder="gemacht"
                  />
                </label>
                <label>
                  Helping verb
                  <Select value={editPastAuxiliary} onValueChange={(value) => setEditPastAuxiliary(value as "haben" | "sein")}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="haben">haben</SelectItem>
                      <SelectItem value="sein">sein</SelectItem>
                    </SelectContent>
                  </Select>
                </label>
              </>
            )}
            <label>
              {locale === "uk" ? "Значення українською" : "English meaning"}
              <input
                required
                value={newMeaning}
                onChange={(e) => setNewMeaning(e.target.value)}
                placeholder={locale === "uk" ? "починати" : "to begin"}
              />
            </label>
            <label>
              Hint (optional)
              <input
                value={newHint}
                onChange={(e) => setNewHint(e.target.value)}
                placeholder="Shown before you answer"
              />
            </label>
            <label>
              Memory tip (optional)
              <input
                value={newTip}
                onChange={(e) => setNewTip(e.target.value)}
                placeholder="an + fangen → starts separately"
              />
            </label>
            {WORD_PICTURES_ENABLED && (() => {
              const savedPhoto = editing ? pictures[editing.id] : undefined;
              const shownPhoto = photoDraft === undefined ? savedPhoto : photoDraft;
              return (
                <div className="word-photo-field">
                  <span className="word-photo-label">Photo (optional)</span>
                  <div className="word-photo-row">
                    {shownPhoto ? (
                      <img className="word-photo-preview" src={shownPhoto} alt="" />
                    ) : editing ? (
                      <WordPicture wordId={editing.id} size="md" className="word-photo-emoji" />
                    ) : null}
                    <Button type="button" variant="outline" onClick={() => photoInputRef.current?.click()}>
                      <Camera size={16} /> {shownPhoto ? "Change photo" : "Choose photo"}
                    </Button>
                    {shownPhoto && (
                      <Button type="button" variant="ghost" onClick={() => setPhotoDraft(null)}>
                        Remove photo
                      </Button>
                    )}
                  </div>
                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/*"
                    hidden
                    data-testid="word-photo-input"
                    onChange={choosePhoto}
                  />
                </div>
              );
            })()}
            <Button type="submit">Save</Button>
          </form>
        </DialogContent>
      </Dialog>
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
const WordBankGrid = memo(function WordBankGrid({
  words,
  progress,
  tips,
  onEdit,
  onChangeStatus,
}: {
  words: VocabWord[];
  progress: ProgressMap;
  tips: Record<string, string>;
  onEdit: (word: VocabWord, itemProgress?: ProgressItem, personalTip?: string) => void;
  onChangeStatus: (word: VocabWord, status: Status) => void;
}) {
  return (
    <div className="word-grid">
      {words.map((word) => (
        <WordBankCard
          key={word.id}
          word={word}
          itemProgress={progress[word.id]}
          personalTip={tips[word.id]}
          onEdit={onEdit}
          onChangeStatus={onChangeStatus}
        />
      ))}
    </div>
  );
});
const WordBankCard = memo(function WordBankCard({
  word,
  itemProgress,
  personalTip,
  onEdit,
  onChangeStatus,
}: {
  word: VocabWord;
  itemProgress?: ProgressItem;
  personalTip?: string;
  onEdit: (word: VocabWord, itemProgress?: ProgressItem, personalTip?: string) => void;
  onChangeStatus: (word: VocabWord, status: Status) => void;
}) {
  const locale = useContext(LocaleContext);
  const status = state(word, itemProgress);
  const tip = personalTip?.trim() || builtInTip(word);
  const passed = required(word).filter((mode) => itemProgress?.passed?.[mode]).length;
  return localizeNode((
    <article className="word-card" data-tour="word-card">
      <div className="word-meta">
        <b>{word.kind}</b>
        <div>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Pronounce ${label(word)}`}
            title="Pronounce word"
            onClick={() => playWord(word)}
          >
            <Volume2 size={15} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Edit ${label(word)}`}
            title="Edit word"
            onClick={() => onEdit(word, itemProgress, personalTip)}
          >
            <Pencil size={15} />
          </Button>
        </div>
      </div>
      <div className="word-card-title">
        <WordPicture wordId={word.id} size="md" />
        <WordTitle word={word} />
      </div>
      <p className="word-card-meaning">{meaningForLocale(word.meaning, locale)}</p>
      {word.kind === "noun" && (
        <small className="plural-card-line">
          plural · <b>{pluralText(word)}</b>
          {hasPlural(word) && <PluralSpeechButton word={word} />}
        </small>
      )}
      {(hasConjugation(word) || word.past || word.example || tip) && (
        <details className="word-card-details">
          <summary>
            <Lightbulb size={14} />
            Learning help
            <ChevronDown size={14} />
          </summary>
          <div className="word-card-details-body">
            {hasConjugation(word) && <ConjugationSummary word={word} compact />}
            {word.past && <PastSummary word={word} />}
            {word.example && <blockquote>{word.example}</blockquote>}
            {tip && (
              <small className="word-card-tip">
                <Lightbulb size={13} />
                {tip}
              </small>
            )}
          </div>
        </details>
      )}
      <WordStats progress={itemProgress} compact />
      <div className="card-status">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className={`card-status-button card-status-badge status-${status}`}
              aria-label={`Change status for ${label(word)}. Current status: ${stateLabel[status]}`}
            >
              {stateLabel[status]}
              <ChevronDown size={13} />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="practice-word-menu">
            <DropdownMenuLabel>Change status</DropdownMenuLabel>
            <DropdownMenuItem
              disabled={status === "new"}
              onSelect={() => onChangeStatus(word, "new")}
            >
              <Eye /> New
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={status === "learning"}
              onSelect={() => onChangeStatus(word, "learning")}
            >
              <BookOpen /> Learning
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={status === "needs"}
              onSelect={() => onChangeStatus(word, "needs")}
            >
              <Brain /> Needs practice
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={status === "known"}
              onSelect={() => onChangeStatus(word, "known")}
            >
              <Check /> Known
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {status === "learning" && passed === required(word).length && (
        <Button
          variant="outline"
          className="word-status-action"
          onClick={() => onChangeStatus(word, "known")}
        >
          <Check size={15} />
          Move to known
        </Button>
      )}
    </article>
  ), locale);
});
// Content of a Sort new words card; also drawn on the next card waiting underneath (inert there).
function SortWordBody({ word, tip, onSpeak }: { word: VocabWord; tip: string; onSpeak?: () => void }) {
  const locale = useContext(LocaleContext);
  return localizeNode((
    <div className="sort-card">
      <span className="eyebrow">New word</span>
      <WordPicture wordId={word.id} size="lg" />
      <WordTitle word={word} onSpeak={onSpeak} />
      <p className="sort-meaning">{meaningForLocale(word.meaning, locale)}</p>
      {word.kind === "noun" && (
        <div className="plural-with-audio">
          <p>
            Plural: <b>{pluralText(word)}</b>
          </p>
          {hasPlural(word) && <PluralSpeechButton word={word} />}
        </div>
      )}
      {hasConjugation(word) && <ConjugationSummary word={word} />}
      {word.example && <blockquote>{word.example}</blockquote>}
      {tip && (
        <p className="reveal-tip">
          <Lightbulb size={14} />
          <span>{tip}</span>
        </p>
      )}
    </div>
  ), locale);
}
function WordTitle({ word, onSpeak }: { word: VocabWord; onSpeak?: () => void }) {
  return (
    <h2
      className={`${
        word.article ? `gender-word ${genderClass[word.article]}` : "plain-word"
      }${onSpeak ? " has-speak" : ""}${label(word).length > 19 ? " word-xl" : label(word).length > 13 ? " word-lg" : ""}`}
    >
      {label(word)}
      {onSpeak && (
        <button
          type="button"
          className="speak-in-word"
          aria-label="Pronounce word"
          title="Pronounce word"
          onClick={onSpeak}
        >
          <Volume2 size={20} />
        </button>
      )}
    </h2>
  );
}
function PluralSpeechButton({ word }: { word: VocabWord }) {
  const locale = useContext(LocaleContext);
  return localizeNode((
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="plural-speech-button"
      aria-label={`Pronounce plural ${pluralText(word)}`}
      title="Pronounce plural"
      onClick={() => playPlural(word)}
    >
      <Volume2 size={15} />
    </Button>
  ), locale);
}
function ConjugationSummary({
  word,
  compact = false,
}: {
  word: VocabWord;
  compact?: boolean;
}) {
  const locale = useContext(LocaleContext);
  if (!hasConjugation(word)) return null;
  return localizeNode((
    <div className={`conjugation-summary${compact ? " conjugation-summary-compact" : ""}`}>
      <div className="conjugation-summary-head">
        <span>Present tense</span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="conjugation-speech-button"
          aria-label={`Pronounce ${word.german}`}
          title="Pronounce infinitive"
          onClick={() => playWord(word)}
        >
          <Volume2 size={15} />
        </Button>
      </div>
      <div className="conjugation-summary-grid">
        {CONJUGATION_PERSONS.map((person) => (
          <span key={person}>
            <small>{person}</small>
            <b>{word.conjugation![person]}</b>
          </span>
        ))}
      </div>
    </div>
  ), locale);
}
function PastSummary({ word }: { word: VocabWord }) {
  const locale = useContext(LocaleContext);
  const past = word.past;
  if (!past) return null;
  return localizeNode((
    <div className="past-summary">
      <strong>{past.kind === "perfekt" ? "Perfekt" : "Past of sein / haben"}</strong>
      <span>{past.kind === "perfekt"
        ? `${past.auxiliary === "haben" ? "ich habe" : "ich bin"} ${past.participle}`
        : `ich ${past.ich} · du ${past.du} · er/sie/es ${past.er} · wir ${past.wir} · ihr ${past.ihr} · sie/Sie ${past.sie}`}</span>
    </div>
  ), locale);
}
function AccuracyRangeFilter({
  min,
  max,
  onCommit,
}: {
  min: number;
  max: number;
  onCommit: (min: number, max: number) => void;
}) {
  const locale = useContext(LocaleContext);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<[number, number]>([min, max]);
  const active = min !== 0 || max !== 100;
  return localizeNode((
    <Popover
      open={open}
      onOpenChange={(nextOpen) => {
        if (nextOpen) setDraft([min, max]);
        setOpen(nextOpen);
      }}
    >
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="accuracy-filter-trigger"
          aria-label="Filter word bank by accuracy"
        >
          <SlidersHorizontal size={16} />
          {active ? `${min}%–${max}%` : "Accuracy"}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="accuracy-filter-popover" align="end">
        <div className="accuracy-filter-head">
          <span>Accuracy range</span>
          <strong>{draft[0]}%–{draft[1]}%</strong>
        </div>
        <Slider
          className="accuracy-range-slider"
          min={0}
          max={100}
          step={1}
          value={draft}
          onValueChange={(value) => setDraft(value as [number, number])}
          aria-label="Choose minimum and maximum accuracy"
        />
        <div className="accuracy-filter-scale"><span>0%</span><span>100%</span></div>
        <Button
          type="button"
          className="accuracy-filter-apply"
          onClick={() => {
            onCommit(draft[0], draft[1]);
            setOpen(false);
          }}
        >
          Apply
        </Button>
      </PopoverContent>
    </Popover>
  ), locale);
}
function WordStats({
  progress,
  compact = false,
}: {
  progress?: ProgressItem;
  compact?: boolean;
}) {
  const locale = useContext(LocaleContext);
  const attempts = progress?.seen || 0;
  const mistakes = progress ? answerMistakes(progress) : 0;
  const accuracyValue = answerAccuracy(progress);
  const accuracy = accuracyValue === null ? "—" : `${accuracyValue}%`;
  return localizeNode((
    <div
      className={`word-stats${compact ? " word-stats-compact" : ""}`}
      aria-label="Current word statistics"
    >
      <div>
        <strong>{attempts}</strong>
        <span>Attempts</span>
      </div>
      <div>
        <strong>{mistakes}</strong>
        <span>Mistakes</span>
      </div>
      <div>
        <strong>{accuracy}</strong>
        <span>Accuracy</span>
      </div>
    </div>
  ), locale);
}
function ArticlePicker({
  value,
  set,
  checked,
  answer,
  shake = false,
}: {
  value: Article | "";
  set: (a: Article) => void;
  checked: boolean;
  answer: Article;
  shake?: boolean;
}) {
  return (
    <div className={`article-picker${shake ? " shake" : ""}`}>
      {(["der", "die", "das"] as Article[]).map((a) => (
        <button
          type="button"
          disabled={checked}
          key={a}
          onClick={() => set(a)}
          className={`${genderClass[a]} ${checked ? (a === answer ? "right" : a === value ? "wrong" : "dim") : a === value ? "picked" : ""}`}
        >
          {a}
        </button>
      ))}
    </div>
  );
}
function SortCounts({ added, skipped }: { added: number; skipped: number }) {
  const locale = useContext(LocaleContext);
  return localizeNode((
    <ul className="round-summary">
      <li className="round-added">{`${added} added to learning`}</li>
      <li className="round-skipped">{`${skipped} skipped`}</li>
    </ul>
  ), locale);
}
function SessionSummary({ score }: { score: SessionScore }) {
  const locale = useContext(LocaleContext);
  if (!score.attempts) return null;
  const accuracy = Math.round((score.accuracySum / score.attempts) * 100);
  return localizeNode((
    <div className="session-summary" aria-label="Session results">
      <div><strong>{score.attempts}</strong><span>Answered</span></div>
      <div><strong>{score.correct}</strong><span>Correct</span></div>
      <div><strong>{score.withErrors}</strong><span>With mistakes</span></div>
      <div><strong>{accuracy}%</strong><span>Accuracy</span></div>
    </div>
  ), locale);
}

function SessionHistory({ history, onBack }: { history: SessionHistoryEntry[]; onBack: () => void }) {
  const locale = useContext(LocaleContext);
  const [visibleCount, setVisibleCount] = useState(5);
  const answered = history
    .filter((entry) => entry.score.attempts > 0)
    .sort((a, b) => Date.parse(a.updatedAt) - Date.parse(b.updatedAt));
  const answerCount = answered.reduce((sum, entry) => sum + entry.score.attempts, 0);
  const correctCount = answered.reduce((sum, entry) => sum + entry.score.correct, 0);
  const accuracy = answerCount
    ? Math.round(answered.reduce((sum, entry) => sum + entry.score.accuracySum, 0) / answerCount * 100)
    : null;
  const accuracyPoints = answered.slice(-10).map((entry, index) => ({
    session: index + 1,
    accuracy: Math.round(entry.score.accuracySum / entry.score.attempts * 100),
  }));
  const activity = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));
    return {
      key: date.toDateString(),
      day: new Intl.DateTimeFormat(locale === "uk" ? "uk-UA" : "en-US", { weekday: "short" }).format(date),
      sessions: 0,
    };
  });
  const days = new Map(activity.map((day) => [day.key, day]));
  history.forEach((entry) => {
    const day = days.get(new Date(entry.updatedAt).toDateString());
    if (day) day.sessions += 1;
  });
  return localizeNode((
    <section className="session-history" aria-label="Session history">
      <Button variant="ghost" className="session-history-back" onClick={onBack}>
        <ArrowLeft size={16} /> Word bank
      </Button>
      <div className="session-history-heading">
        <div>
          <span className="eyebrow">Over time</span>
          <h2>Session history</h2>
        </div>
        <span>{history.length} {history.length === 1 ? "session" : "sessions"}</span>
      </div>
      {history.length ? (
        <>
          <div className="history-overview" aria-label="Session totals">
            <div><strong>{history.length}</strong><span>Sessions</span></div>
            <div><strong>{answerCount}</strong><span>Answers</span></div>
            <div><strong>{correctCount}</strong><span>Correct</span></div>
            <div><strong>{accuracy === null ? "—" : `${accuracy}%`}</strong><span>Accuracy</span></div>
          </div>
          <div className="history-charts">
            <section className="history-chart">
              <h3>Accuracy trend</h3>
              {accuracyPoints.length > 0 && <p>Last {accuracyPoints.length} answered {accuracyPoints.length === 1 ? "session" : "sessions"}, oldest to newest</p>}
              {accuracyPoints.length ? (
                <AccuracyChart points={accuracyPoints} />
              ) : <div className="history-chart-empty">Answers will appear here after your first quiz.</div>}
            </section>
            <section className="history-chart">
              <h3>Practice activity</h3>
              <p>Sessions updated in the last 7 days</p>
              <ActivityChart days={activity} />
            </section>
          </div>
          <h3 className="history-records-heading">Sessions</h3>
          <ol className="session-history-list">
            {history.slice(0, visibleCount).map((entry) => {
              const accuracy = entry.score.attempts
                ? Math.round((entry.score.accuracySum / entry.score.attempts) * 100)
                : null;
              const complete = entry.completed >= entry.total;
              return (
                <li key={entry.id} className="session-history-item">
                  <div className="session-history-item-heading">
                    <div>
                      <strong>{sessionModeName[entry.mode]}</strong>
                      <span>{complete ? "Finished" : "Partial"}</span>
                    </div>
                    <time dateTime={entry.updatedAt}>
                      {new Intl.DateTimeFormat(locale === "uk" ? "uk-UA" : "en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                      }).format(new Date(entry.updatedAt))}
                    </time>
                  </div>
                  <div className="session-history-context">
                    <span>Category: {entry.topic}</span>
                    <span>Practice list: {historyListName(entry)}</span>
                  </div>
                  <div className="session-history-results">
                    <span>{entry.completed}/{entry.total} {entry.mode === "learn" ? "sorted" : "words"}</span>
                    {entry.mode !== "learn" && (
                      <>
                        <span>{entry.score.attempts} answered</span>
                        <span>{entry.score.correct} correct</span>
                        <span>{entry.score.withErrors} with mistakes</span>
                        <strong>{accuracy === null ? "—" : `${accuracy}%`} accuracy</strong>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
          {visibleCount < history.length && (
            <Button variant="outline" onClick={() => setVisibleCount((count) => count + 5)}>
              Show older sessions
            </Button>
          )}
        </>
      ) : (
        <p>Your sessions will appear here once you start practicing.</p>
      )}
    </section>
  ), locale);
}

function AccuracyChart({ points }: { points: Array<{ session: number; accuracy: number }> }) {
  const locale = useContext(LocaleContext);
  const x = (index: number) => points.length === 1 ? 215 : 42 + index * 346 / (points.length - 1);
  const y = (accuracy: number) => 150 - accuracy * 1.35;
  return localizeNode((
    <div className="history-chart-plot" role="img" aria-label={`Accuracy by session: ${points.map((point) => `${point.session}: ${point.accuracy}%`).join(", ")}`}>
      <svg viewBox="0 0 400 190" aria-hidden="true">
        {[0, 50, 100].map((value) => (
          <g key={value}>
            <line x1="42" x2="388" y1={y(value)} y2={y(value)} stroke="#e6ebef" />
            <text x="34" y={y(value) + 4} textAnchor="end">{value}%</text>
          </g>
        ))}
        <polyline points={points.map((point, index) => `${x(index)},${y(point.accuracy)}`).join(" ")} fill="none" stroke="#527d3c" strokeWidth="3" strokeLinejoin="round" />
        {points.map((point, index) => (
          <g key={index}>
            <circle cx={x(index)} cy={y(point.accuracy)} r="4.5" fill="#527d3c" />
            <text x={x(index)} y="177" textAnchor="middle">#{point.session}</text>
          </g>
        ))}
      </svg>
    </div>
  ), locale);
}

function ActivityChart({ days }: { days: Array<{ day: string; sessions: number }> }) {
  const locale = useContext(LocaleContext);
  const max = Math.max(1, ...days.map((day) => day.sessions));
  return localizeNode((
    <div className="history-chart-plot" role="img" aria-label={`Sessions by day: ${days.map((day) => `${day.day}: ${day.sessions}`).join(", ")}`}>
      <svg viewBox="0 0 400 190" aria-hidden="true">
        <line x1="42" x2="390" y1="151" y2="151" stroke="#e6ebef" />
        <line x1="42" x2="390" y1="16" y2="16" stroke="#e6ebef" />
        <text x="34" y="155" textAnchor="end">0</text>
        <text x="34" y="20" textAnchor="end">{max}</text>
        {days.map((day, index) => {
          const height = day.sessions / max * 135;
          const x = 48 + index * 49;
          return (
            <g key={index}>
              {day.sessions > 0 && (
                <>
                  <rect x={x} y={151 - height} width="28" height={height} rx="5" fill="#98b970" />
                  <text x={x + 14} y={Math.max(12, 146 - height)} textAnchor="middle">{day.sessions}</text>
                </>
              )}
              <text x={x + 14} y="177" textAnchor="middle">{day.day}</text>
            </g>
          );
        })}
      </svg>
    </div>
  ), locale);
}

// After Check (every typing mode): the question is replaced by this (owner, 2026-12-19). One word card: the verdict,
// big picture, the word, its meaning, the user's answer in green or red, the article boxes with a tick or a cross
// (drills that asked for the article) and the form the drill asked for. The buttons come last, low on the screen
// where a thumb reaches them. No tip.
function Result({
  word,
  result,
  drill,
  answers,
  rows,
  pickedArticle,
  separableSentence,
  onSpeak,
  keep,
  status,
  canMarkKnown,
  onNext,
  onKeep,
  onSkip,
  onMarkKnown,
}: {
  word: VocabWord;
  result: { earned: number; possible: number };
  drill: Drill;
  answers: { text: string; ok: boolean }[];
  rows: { person: string; expected: string; answer: string; ok: boolean }[] | null;
  pickedArticle: Article | "" | null;
  separableSentence?: string;
  onSpeak: () => void;
  keep: boolean;
  status: Status;
  canMarkKnown: boolean;
  onNext: (moveToPractice?: boolean) => void;
  onKeep: () => void;
  onSkip: () => void;
  onMarkKnown: () => void;
}) {
  const locale = useContext(LocaleContext);
  const perfect = result.earned === result.possible;
  const chips = [
    ...(pickedArticle && word.article ? [{ text: pickedArticle, ok: pickedArticle === word.article }] : []),
    ...answers,
  ];
  return localizeNode((
    <div data-result className={`result-wrap ${perfect ? "perfect" : "retry"}`}>
    <div className={`result-card ${perfect ? "perfect" : "retry"}`}>
      <WordPicture wordId={word.id} size="lg" />
      <WordTitle word={word} onSpeak={onSpeak} />
      <p className="result-card-meaning">{meaningForLocale(word.meaning, locale)}</p>
      {drill === "forms" && word.kind === "noun" && (
        <div className="plural-with-audio">
          <p>
            Plural: <b>{pluralText(word)}</b>
          </p>
          {hasPlural(word) && <PluralSpeechButton word={word} />}
        </div>
      )}
      {drill === "past" && word.past?.kind === "perfekt" && (
        <p className="result-card-form">
          {word.past.auxiliary === "haben" ? "ich habe" : "ich bin"} {word.past.participle}
        </p>
      )}
      {drill === "separable" && separableSentence && (
        <p className="result-card-form">{separableSentence}</p>
      )}
      {chips.length > 0 && (
        <div className="result-chips">
          {chips.map((chip, i) => (
            <span key={i} className={`result-chip ${chip.ok ? "ok" : "bad"}`}>
              {chip.ok ? <Check size={15} strokeWidth={3} /> : <X size={15} strokeWidth={3} />}
              {chip.text}
            </span>
          ))}
        </div>
      )}
      {rows && (
        <div className="result-rows">
          {rows.map((row) => (
            <div key={row.person} className={`result-row ${row.ok ? "ok" : "bad"}`}>
              <small>{row.person}</small>
              <b>{row.expected}</b>
              <span className="result-row-mark">
                {row.ok ? <Check size={15} strokeWidth={3} /> : <><X size={15} strokeWidth={3} />{row.answer || "…"}</>}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
    <SessionFooter>
    <div className="result-actions">
      {((perfect && canMarkKnown) || status === "learning") && (
        <Button onClick={onMarkKnown}>
          <Check size={17} /> Move to known
        </Button>
      )}
      {((!perfect && status === "known") || status === "learning") && (
        <Button onClick={() => onNext(true)}>
          Add to practice <Brain size={17} />
        </Button>
      )}
      {keep && !perfect && (
        <Button variant="outline" onClick={onKeep}>
          <Check size={17} /> Keep known
        </Button>
      )}
      <Button variant="secondary" onClick={onSkip}>
        Next <ChevronRight size={17} />
      </Button>
    </div>
    </SessionFooter>
    </div>
  ), locale);
}
