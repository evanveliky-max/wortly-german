// Shared app types (moved from app/page.tsx).
import { VocabWord } from "@/app/word-data";

export type Drill = "meaning" | "recall" | "forms" | "conjugation" | "past" | "separable";
export type Mode = "learn" | Drill | "conjugation_irregular" | "smart" | "refresh";
export type HistoryMode = Mode | "conjugation_mix";
export type Status = "new" | "learning" | "needs" | "known";
export type ProgressItem = {
  seen: number;
  earned: number;
  possible: number;
  accuracySum?: number;
  accuracyCount?: number;
  statsVersion?: 2;
  status?: Status;
  correct?: number;
  mistakes?: number;
  known?: boolean;
  lastPerfect?: boolean;
  passed?: Partial<Record<Drill, boolean>>;
  /** Correct answers per drill (lib/mastery.ts). */
  drillCorrect?: Partial<Record<Drill, number>>;
  /** Mistakes since the word became Known (lib/mastery.ts). */
  knownMistakes?: number;
};
export type ProgressMap = Record<string, ProgressItem>;
export type SavedView = {
  tab: string;
  topic: string;
  mode: Mode;
  focus: Status | "priority";
};
export type RefreshSnapshot = { ids: string[]; total: number; round?: number };
export type RefreshSnapshots = Record<string, RefreshSnapshot>;
export type SortSnapshots = Record<string, string[]>;
export type PracticeSnapshots = Record<string, string[]>;
export type SessionQueues = Record<string, string[]>;
export type OrderSeeds = Record<string, string>;
export type SessionScore = {
  attempts: number;
  correct: number;
  withErrors: number;
  accuracySum: number;
};
export type SessionScores = Record<string, SessionScore>;
export type SessionHistoryEntry = {
  id: string;
  mode: HistoryMode;
  topic: string;
  focus?: Status | "priority";
  startedAt: string;
  updatedAt: string;
  completed: number;
  total: number;
  score: SessionScore;
};
export type WordEdit = Pick<VocabWord, "kind" | "german" | "meaning"> &
  Pick<Partial<VocabWord>, "article" | "plural" | "past">;
export type WordEdits = Record<string, WordEdit>;
