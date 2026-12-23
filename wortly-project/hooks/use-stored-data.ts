// Saved data: the first load from localStorage and the effects that write each piece back.
// Both effect bodies are moved verbatim from Home. Storage keys must never change (AGENTS.md).
import { useEffect, type Dispatch, type SetStateAction } from "react";
import { toast } from "sonner";
import { TOPICS, type VocabWord } from "@/app/word-data";
import type { Mode, Status, ProgressMap, SavedView, SessionScore, SessionHistoryEntry, WordEdits } from "@/app/types";
import { EMPTY_SESSION_SCORE } from "@/app/config";
import { browserLocale } from "@/lib/locale";
import { readTutorialState, tutorialEntry } from "@/lib/tutorial";
import { readPictures } from "@/lib/picture";
import { parseStored, persistWithBackup, restoreProgress, restoreCustom, restoreRefreshSnapshots, restoreSortSnapshots, restorePracticeSnapshots, restoreSortQueues, restorePracticeQueues, restoreSessionScores, restoreSessionHistory } from "@/lib/storage";
import { practiceSessionKey, scoreSessionKey, orderSeedFor, orderSessionKey, lastRefreshRound } from "@/lib/session-keys";
import { localizeText } from "@/lib/localize";
import { STORAGE_KEYS } from "@/lib/storage-keys";

type Setter<T> = Dispatch<SetStateAction<T>>;

export type SavedDataSetters = {
  setLocale: Setter<"en" | "uk">;
  setProgress: Setter<ProgressMap>;
  setCustom: Setter<VocabWord[]>;
  setPictures: Setter<Record<string, string>>;
  setWordEdits: Setter<WordEdits>;
  setTips: Setter<Record<string, string>>;
  setHints: Setter<Record<string, string>>;
  setTab: Setter<string>;
  setTopic: Setter<string>;
  setMode: Setter<Mode>;
  setSessionIds: Setter<string[] | null>;
  setSessionDone: Setter<string[]>;
  setFocus: Setter<Status | "priority">;
  setRefreshIds: Setter<string[] | null>;
  setRefreshTotal: Setter<number>;
  setRefreshRound: Setter<number>;
  setSessionScore: Setter<SessionScore>;
  setSessionHistory: Setter<SessionHistoryEntry[]>;
  setOrderSeed: Setter<string>;
  setReady: Setter<boolean>;
  setTutorial: Setter<"intro" | "tour" | null>;
};

/** Reads everything once on first render and marks the app `ready`. Call it where the effect was: first in Home. */
export function useLoadSavedData({ setLocale, setProgress, setCustom, setPictures, setWordEdits, setTips, setHints, setTab, setTopic, setMode, setSessionIds, setSessionDone, setFocus, setRefreshIds, setRefreshTotal, setRefreshRound, setSessionScore, setSessionHistory, setOrderSeed, setReady, setTutorial }: SavedDataSetters, locale: "en" | "uk") {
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
            localStorage.getItem(STORAGE_KEYS.wordEdits),
            {},
          ),
        );
        setTips(
          parseStored<Record<string, string>>(
            localStorage.getItem(STORAGE_KEYS.tips),
            {},
          ),
        );
        setHints(
          parseStored<Record<string, string>>(
            localStorage.getItem(STORAGE_KEYS.hints),
            {},
          ),
        );
        const saved = parseStored<Partial<SavedView>>(
          localStorage.getItem(STORAGE_KEYS.view),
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
        const savedRound = savedRefresh?.round ?? (savedMode === "refresh" ? lastRefreshRound(savedTopic) : 0);
        if (savedMode === "refresh") {
          setRefreshRound(savedRound);
          const snapshot = savedRefresh;
          if (snapshot) {
            setRefreshIds(snapshot.ids);
            setRefreshTotal(snapshot.total);
          }
        }
        setSessionScore(
          restoreSessionScores()[
            scoreSessionKey(
              savedMode,
              savedTopic,
              savedFocus,
              savedRound,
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
              savedRound,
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
}

export type PersistedData = {
  ready: boolean;
  progress: ProgressMap;
  custom: VocabWord[];
  wordEdits: WordEdits;
  tips: Record<string, string>;
  hints: Record<string, string>;
  tab: string;
  topic: string;
  mode: Mode;
  focus: Status | "priority";
  refreshRound: number;
  sessionScore: SessionScore;
  sessionHistory: SessionHistoryEntry[];
  refreshIds: string[] | null;
  refreshTotal: number;
  sessionDone: string[];
  sessionIds: string[] | null;
};

/** Writes each piece of saved data back once `ready`. Call it right after useLoadSavedData. */
export function usePersistData({ ready, progress, custom, wordEdits, tips, hints, tab, topic, mode, focus, refreshRound, sessionScore, sessionHistory, refreshIds, refreshTotal, sessionDone, sessionIds }: PersistedData) {
  useEffect(() => {
    if (ready) persistWithBackup(STORAGE_KEYS.progress, progress);
  }, [progress, ready]);
  useEffect(() => {
    if (ready) persistWithBackup(STORAGE_KEYS.custom, custom);
  }, [custom, ready]);
  useEffect(() => {
    if (ready) persistWithBackup(STORAGE_KEYS.wordEdits, wordEdits);
  }, [wordEdits, ready]);
  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEYS.tips, JSON.stringify(tips));
  }, [tips, ready]);
  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEYS.hints, JSON.stringify(hints));
  }, [hints, ready]);
  useEffect(() => {
    if (ready)
      localStorage.setItem(
        STORAGE_KEYS.view,
        JSON.stringify({ tab, topic, mode, focus } satisfies SavedView),
      );
  }, [tab, topic, mode, focus, ready]);
  useEffect(() => {
    if (!ready) return;
    const scores = restoreSessionScores();
    scores[scoreSessionKey(mode, topic, focus, refreshRound)] = sessionScore;
    localStorage.setItem(STORAGE_KEYS.sessionScores, JSON.stringify(scores));
  }, [ready, mode, topic, focus, refreshRound, sessionScore]);
  useEffect(() => {
    if (ready)
      persistWithBackup(STORAGE_KEYS.sessionHistory, sessionHistory);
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
      STORAGE_KEYS.refreshSessions,
      JSON.stringify(snapshots),
    );
  }, [ready, mode, topic, refreshIds, refreshTotal, refreshRound]);
  useEffect(() => {
    if (!ready || mode !== "learn") return;
    const snapshots = restoreSortSnapshots();
    snapshots[topic] = sessionDone;
    localStorage.setItem(STORAGE_KEYS.sortSessions, JSON.stringify(snapshots));
  }, [ready, mode, topic, sessionDone]);
  useEffect(() => {
    if (!ready || mode !== "learn" || sessionIds === null) return;
    const queues = restoreSortQueues();
    queues[topic] = sessionIds;
    localStorage.setItem(STORAGE_KEYS.sortQueues, JSON.stringify(queues));
  }, [ready, mode, topic, sessionIds]);
  useEffect(() => {
    if (!ready || mode === "learn" || mode === "refresh") return;
    const snapshots = restorePracticeSnapshots();
    snapshots[practiceSessionKey(mode, topic, focus)] = sessionDone;
    localStorage.setItem(
      STORAGE_KEYS.practiceSessions,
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
    localStorage.setItem(STORAGE_KEYS.practiceQueues, JSON.stringify(queues));
  }, [ready, mode, topic, focus, sessionIds]);
}
