// Starting over and switching lists: Reset session, Refresh known's restart, changing the mode or topic.
// Each one loads the saved queue, progress and score of the list it switches to. Moved verbatim from Home.
import type { Dispatch, SetStateAction } from "react";
import type { VocabWord } from "@/app/word-data";
import type { Mode, Status, SessionScore } from "@/app/types";
import { EMPTY_SESSION_SCORE, ROUND_SIZE, WORD_BANK_BATCH } from "@/app/config";
import { nextSessionOrder, seedCount } from "@/lib/session-order";
import { restoreRefreshSnapshots, restoreSortSnapshots, restorePracticeSnapshots, restoreSortQueues, restorePracticeQueues, restoreSessionScores } from "@/lib/storage";
import { hash, seededHash, practiceSessionKey, orderSessionKey, scoreSessionKey, lastRefreshRound, renewOrderSeed, orderSeedFor } from "@/lib/session-keys";

type Setter<T> = Dispatch<SetStateAction<T>>;

export function useSessionActions({ mode, topic, focus, refreshRound, orderSeed, eligiblePool, pool, refreshIds, sessionIds, setOrderSeed, setRefreshRound, setRefreshIds, setRefreshTotal, setSessionIds, setSessionDone, setSessionScore, setRoundAck, setMode, setFocus, setTopic, setCategoryOpen, setVisibleWordCount, reset }: { mode: Mode; topic: string; focus: Status | "priority"; refreshRound: number; orderSeed: string; eligiblePool: VocabWord[]; pool: VocabWord[]; refreshIds: string[] | null; sessionIds: string[] | null; setOrderSeed: Setter<string>; setRefreshRound: Setter<number>; setRefreshIds: Setter<string[] | null>; setRefreshTotal: Setter<number>; setSessionIds: Setter<string[] | null>; setSessionDone: Setter<string[]>; setSessionScore: Setter<SessionScore>; setRoundAck: Setter<number>; setMode: Setter<Mode>; setFocus: Setter<Status | "priority">; setTopic: Setter<string>; setCategoryOpen: Setter<boolean>; setVisibleWordCount: Setter<number>; reset: () => void }) {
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
    const nextRound = snapshot?.round ?? (m === "refresh" ? lastRefreshRound(topic) : 0);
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
  const selectTopic = (nextTopic: string) => {
    setTopic(nextTopic);
    setCategoryOpen(false);
    setVisibleWordCount(WORD_BANK_BATCH);
    const snapshot =
      mode === "refresh" ? restoreRefreshSnapshots()[nextTopic] : null;
    setRefreshIds(snapshot?.ids ?? null);
    setRefreshTotal(snapshot?.total ?? 0);
    const nextRound = snapshot?.round ?? (mode === "refresh" ? lastRefreshRound(nextTopic) : 0);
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
  // Practice list (Smart mix and drills): switch to the saved session of that list.
  const chooseFocus = (nextFocus: Status | "priority") => {
    // The picker only shows outside Sort new words and Refresh known.
    if (mode === "learn" || mode === "refresh") return;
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
  };
  return { resetSession, restartRefresh, chooseMode, selectTopic, chooseFocus };
}
