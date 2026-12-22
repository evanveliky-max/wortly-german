// Accepted and shown meanings of a word in English and Ukrainian (moved from app/page.tsx).
import { UK_MEANINGS } from "@/lib/uk-meanings";
import { UI_UK } from "@/lib/i18n";
import { GOETHE_WORDS, VocabWord } from "@/app/word-data";
import { MEANING_FIXES } from "@/app/words/meaning-fixes";

// Reviewed Ukrainian meanings first, then the older tables (they also serve meanings a user saved before the review).
const REVIEWED_UK = new Map(Object.values(MEANING_FIXES));
const ukMeaning = (meaning: string) => REVIEWED_UK.get(meaning) || UK_MEANINGS[meaning] || UI_UK[meaning];

// The Ukrainian table stores several accepted answers separated by "|".
// For display, show only the first (main) one; the others are still accepted when checking.
export const meaningForLocale = (meaning: string, locale: "en" | "uk") =>
  locale === "uk"
    ? (ukMeaning(meaning) || meaning).split("|")[0].trim()
    : meaning;
// Built-in words with the same German text and article (die Bank = bank or bench; sein = to be or his).
// Meaning mode shows only the German word, so it accepts the meaning of any of them.
export const SAME_GERMAN = GOETHE_WORDS.reduce<Map<string, VocabWord[]>>((map, w) => {
  const key = `${w.article ?? ""}|${w.german}`;
  map.set(key, [...(map.get(key) ?? []), w]);
  return map;
}, new Map());
export const meaningsOf = (w: VocabWord) => [
  w.meaning,
  ...(SAME_GERMAN.get(`${w.article ?? ""}|${w.german}`) ?? []).filter((o) => o.id !== w.id).map((o) => o.meaning),
];
export const meaningAnswer = (w: VocabWord) => meaningsOf(w).join(" / ");
export const ukMeaningAnswer = (w: VocabWord) =>
  meaningsOf(w).map((m) => ukMeaning(m) || "").filter(Boolean).join("|");
export const meaningAnswerText = (w: VocabWord, locale: "en" | "uk") =>
  meaningsOf(w).map((m) => meaningForLocale(m, locale)).join(" / ");
