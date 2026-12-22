// The contract every drill honours (Open/Closed: a new drill is one new file in lib/drills plus one
// registry line, and one question component in components/drills). Grading, the result card, the
// article rule and list eligibility read a drill's definition instead of checking its name.
import type { LucideIcon } from "lucide-react";
import type { Article, ConjugationPerson, VocabWord } from "@/app/word-data";
import type { SeparablePrompt } from "@/app/separable-prompts";
import type { Drill } from "@/app/types";

/** The current question as a drill sees it (the matching fields of `CurrentQuestion`). */
export type DrillContext = {
  question: VocabWord;
  isNoun: boolean;
  conjugationRows: ReadonlyArray<readonly [ConjugationPerson, string]>;
  past: VocabWord["past"];
  pastRows: ReadonlyArray<readonly [ConjugationPerson, string]>;
  separablePrompt: SeparablePrompt | undefined;
  locale: "en" | "uk";
};

/** What the learner typed or picked (the matching fields of `useAnswerForm`). */
export type DrillAnswers = {
  meaning: string;
  recall: string;
  article: Article | "";
  plural: string;
  conjugationAnswers: Partial<Record<ConjugationPerson, string>>;
  pastAuxiliary: "haben" | "sein" | "";
  pastParticiple: string;
  pastAnswers: Partial<Record<ConjugationPerson, string>>;
  separableVerb: string;
  separablePrefix: string;
};

export type Grade = { earned: number; possible: number };
/** One typed answer part on the result card, green tick or red cross. */
export type AnswerChip = { text: string; ok: boolean };
/** One person row on the result card (Conjugation, Past of sein / haben). */
export type AnswerRow = { person: string; expected: string; answer: string; ok: boolean };

export type DrillDefinition = {
  id: Drill;
  /** Drills menu: name, note under it, icon. English; `UI_UK` translates them. */
  name: string;
  note: string;
  icon: LucideIcon;
  /** Empty-list text when the drill has no words here; null shows the general text. */
  emptyNote: string | null;
  /** May this word be practised in this drill (list filter of the drill's own mode). */
  eligible: (word: VocabWord) => boolean;
  /** Can the question be drawn for this word (otherwise the trainer shows Noun forms, as before). */
  canShow: (ctx: DrillContext) => boolean;
  /** Check needs a picked article first (the picker shakes instead). */
  needsArticle: (ctx: DrillContext) => boolean;
  /** Score of a Check; null when the drill cannot grade this word (nothing is staged). */
  grade: (ctx: DrillContext, answers: DrillAnswers) => Grade | null;
  /** Typed answer parts for the result card. */
  chips: (ctx: DrillContext, answers: DrillAnswers) => AnswerChip[];
  /** Person rows for the result card, or null when the drill shows none. */
  rows: (ctx: DrillContext, answers: DrillAnswers) => AnswerRow[] | null;
  /** After Check, play the plural instead of the word. */
  speaksPlural: (word: VocabWord) => boolean;
  /** Falls back to the built-in hint (`defaultHint`) when there is no personal one. */
  builtInHint: boolean;
};

/** Defaults for the optional behaviour; a drill spreads them and overrides what differs. */
export const DRILL_DEFAULTS = {
  emptyNote: null,
  eligible: () => true,
  canShow: () => true,
  needsArticle: () => false,
  chips: () => [],
  rows: () => null,
  speaksPlural: () => false,
  builtInHint: false,
} satisfies Partial<DrillDefinition>;

/** Adds a typed part to the chips if it is not empty (trimmed). */
export function chipList(parts: [string, boolean][]): AnswerChip[] {
  return parts.filter(([text]) => text.trim()).map(([text, ok]) => ({ text: text.trim(), ok }));
}

/** Person rows with the user's answers, each checked like a conjugation form. */
export function answerRows(
  list: ReadonlyArray<readonly [ConjugationPerson, string]>,
  answers: Partial<Record<ConjugationPerson, string>>,
  matches: (answer: string, expected: string) => boolean,
): AnswerRow[] {
  return list.map(([person, expected]) => {
    const answer = (answers[person] || "").trim();
    return { person, expected, answer, ok: matches(answer, expected) };
  });
}
