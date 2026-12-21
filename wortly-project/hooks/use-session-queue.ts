// The practice queue: building it from the eligible words, Refresh known's first fill, dropping
// untouched saved sessions when a word's status changes, and the History log. Moved verbatim from Home;
// each hook is called where its effect was (effect order matters).
import { useEffect, useMemo, useRef, type Dispatch, type RefObject, type SetStateAction } from "react";
import type { VocabWord } from "@/app/word-data";
import type { Mode, Status, ProgressMap, SessionScore, SessionHistoryEntry } from "@/app/types";
import { state } from "@/lib/progress";
import { restoreRefreshSnapshots, restoreSortSnapshots, restorePracticeSnapshots, restoreSortQueues, restorePracticeQueues } from "@/lib/storage";
import { practiceSessionKey, orderSessionKey } from "@/lib/session-keys";
import { STORAGE_KEYS } from "@/lib/storage-keys";

type Setter<T> = Dispatch<SetStateAction<T>>;

export function useSessionQueue({ ready, mode, sessionIds, eligiblePool, orderSeed, words, refreshIds, sessionDone, setSessionIds, setSessionDone }: { ready: boolean; mode: Mode; sessionIds: string[] | null; eligiblePool: VocabWord[]; orderSeed: string; words: VocabWord[]; refreshIds: string[] | null; sessionDone: string[]; setSessionIds: Setter<string[] | null>; setSessionDone: Setter<string[]> }) {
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
  return { pool, queue };
}

export function useRefreshQueueFill({ ready, mode, refreshIds, pool, setRefreshIds, setRefreshTotal }: { ready: boolean; mode: Mode; refreshIds: string[] | null; pool: VocabWord[]; setRefreshIds: Setter<string[] | null>; setRefreshTotal: Setter<number> }) {
  useEffect(() => {
    if (ready && mode === "refresh" && refreshIds === null)
      queueMicrotask(() => {
        const ids = pool.map((w) => w.id);
        setRefreshIds(ids);
        setRefreshTotal(ids.length);
      });
  }, [ready, mode, refreshIds, pool]);
}

export function useStaleSessionCleanup({ ready, words, progress, mode, topic, focus, sessionOpen, refreshIds, refreshTotal, sessionIds, sessionDone, setRefreshIds, setSessionIds }: { ready: boolean; words: VocabWord[]; progress: ProgressMap; mode: Mode; topic: string; focus: Status | "priority"; sessionOpen: boolean; refreshIds: string[] | null; refreshTotal: number; sessionIds: string[] | null; sessionDone: string[]; setRefreshIds: Setter<string[] | null>; setSessionIds: Setter<string[] | null> }) {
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
    localStorage.setItem(STORAGE_KEYS.sortQueues, JSON.stringify(sortQueues));
    const practiceQueues = restorePracticeQueues();
    const practiceDone = restorePracticeSnapshots();
    for (const key of Object.keys(practiceQueues))
      if (
        !(mode !== "learn" && mode !== "refresh" && key === currentKey) &&
        !practiceDone[key]?.length
      )
        delete practiceQueues[key];
    localStorage.setItem(
      STORAGE_KEYS.practiceQueues,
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
      STORAGE_KEYS.refreshSessions,
      JSON.stringify(refreshSnapshots),
    );
    // The open list: reset only if it is not on screen and nothing was answered.
    if (sessionOpen) return;
    if (mode === "refresh") {
      if (refreshIds !== null && refreshIds.length >= refreshTotal) {
        const snapshots = restoreRefreshSnapshots();
        delete snapshots[topic];
        localStorage.setItem(
          STORAGE_KEYS.refreshSessions,
          JSON.stringify(snapshots),
        );
        setRefreshIds(null);
      }
    } else if (sessionIds !== null && sessionDone.length === 0) {
      const queues = mode === "learn" ? restoreSortQueues() : restorePracticeQueues();
      delete queues[currentKey!];
      localStorage.setItem(
        mode === "learn" ? STORAGE_KEYS.sortQueues : STORAGE_KEYS.practiceQueues,
        JSON.stringify(queues),
      );
      setSessionIds(null);
    }
    // Only a status change should trigger this; the rest is read as it is now.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, statusSignature]);
}

export function useSessionHistoryLog({ ready, historyEvent, lastHistoryEvent, sessionTotal, sessionCompleted, sessionScore, mode, topic, focus, refreshRound, orderSeed, setSessionHistory }: { ready: boolean; historyEvent: number; lastHistoryEvent: RefObject<number>; sessionTotal: number; sessionCompleted: number; sessionScore: SessionScore; mode: Mode; topic: string; focus: Status | "priority"; refreshRound: number; orderSeed: string; setSessionHistory: Setter<SessionHistoryEntry[]> }) {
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
}
