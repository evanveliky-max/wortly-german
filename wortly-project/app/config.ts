// App constants. The first five are one-line rollback switches (see "Constants" in AGENTS.md).
import { SessionScore } from "@/app/types";

export const EMPTY_SESSION_SCORE: SessionScore = {
  attempts: 0,
  correct: 0,
  withErrors: 0,
  accuracySum: 0,
};
// One-line switches: set to false to go back to the earlier behaviour.
// COMPACT_ON_PHONES: compact session layout on phones all the time (false: only while the keyboard is open).
// AUTO_KEYBOARD: keep the phone keyboard open from question to question.
export const COMPACT_ON_PHONES = true;
export const AUTO_KEYBOARD = true;
// PERCH_ENABLED: outside a session Wursti jumps onto the tapped element and sits on it (only with Animations on).
export const PERCH_ENABLED = true;
// ROUND_SIZE: every session (Sort new words, Smart mix, drills, Refresh known) is split into rounds of this
// many words, with a short break screen and the round's stats between rounds. A list this size or smaller is
// one round. Set to Infinity to go back to one long list.
export const ROUND_SIZE = 15;
// WORD_PICTURES_ENABLED: emoji on built-in words and own photos (Add / Edit word). false hides all pictures
// (saved photos are kept).
export const WORD_PICTURES_ENABLED = true;
// "Ready for Known": how many correct answers every exercise of a word needs before the stats screens offer to move
// it to Known (Settings, saved as wortly-known-after-v1), and the range Settings allows.
export const KNOWN_AFTER_DEFAULT = 5;
// "Back to practice": how many mistakes a Known word may collect before the same screens offer to move it to Needs
// practice (Settings, saved as wortly-practice-after-v1; same range).
export const PRACTICE_AFTER_DEFAULT = 5;
export const KNOWN_AFTER_MIN = 1;
export const KNOWN_AFTER_MAX = 20;
// Sort new words: how far (px) a card must be dragged sideways to count as a swipe.
export const SWIPE_COMMIT_PX = 90;
export const TEXT_MODES = ["meaning", "recall", "forms", "conjugation", "past", "separable"];
export const WORD_BANK_BATCH = 90;
