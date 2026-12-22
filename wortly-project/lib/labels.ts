// English display names for modes, practice lists, statuses and word kinds (moved from app/page.tsx).
// The Ukrainian UI translates them through UI_UK.
import { HistoryMode, Mode, Status, SessionHistoryEntry } from "@/app/types";
import { WordKind } from "@/app/word-data";

export const sessionProgressLabel: Record<Mode, string> = {
  learn: "Sort new words progress",
  meaning: "Meaning progress",
  recall: "Recall progress",
  forms: "Noun forms progress",
  conjugation: "Conjugation progress",
  conjugation_irregular: "Irregular forms progress",
  past: "Past tense progress",
  separable: "Separable verbs progress",
  smart: "Smart mix progress",
  refresh: "Refresh known progress",
};
export const sessionModeName: Record<HistoryMode, string> = {
  learn: "Sort new words",
  meaning: "Meaning",
  recall: "Recall",
  forms: "Noun forms",
  conjugation: "Conjugation",
  conjugation_irregular: "Conjugation · irregular forms",
  conjugation_mix: "Conjugation mix",
  past: "Past tense",
  separable: "Separable verbs",
  smart: "Smart mix",
  refresh: "Refresh known",
};
export const practiceListName: Record<Status | "priority", string> = {
  priority: "Priority mix",
  new: "New words",
  learning: "Learning",
  needs: "Needs practice",
  known: "Known",
};
export function historyListName(entry: SessionHistoryEntry) {
  if (entry.mode === "learn") return "New words";
  if (entry.mode === "refresh") return "Known";
  if (entry.focus && practiceListName[entry.focus])
    return practiceListName[entry.focus];
  try {
    // Older history entries stored the practice list in their session ID.
    const key = JSON.parse(entry.id.slice(0, entry.id.lastIndexOf(":")));
    if (Array.isArray(key) && key[0] === "practice" &&
        typeof key[3] === "string" && key[3] in practiceListName)
      return practiceListName[key[3] as Status | "priority"];
  } catch {}
  return "Priority mix";
}
export const kinds: Array<{ value: WordKind; label: string }> = [
  { value: "noun", label: "Noun" },
  { value: "verb", label: "Verb" },
  { value: "modal verb", label: "Modal verb" },
  { value: "pronoun", label: "Pronoun" },
  { value: "preposition", label: "Preposition" },
  { value: "conjunction", label: "Conjunction" },
  { value: "phrase", label: "Phrase" },
  { value: "other", label: "Other" },
];
export const stateLabel: Record<Status, string> = {
  new: "New",
  learning: "Learning",
  needs: "Needs practice",
  known: "Known",
};
