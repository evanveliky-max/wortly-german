// Small helpers about one word: display label, plural, conjugation, article class, built-in hint (moved from app/page.tsx).
import { Article, VocabWord, CONJUGATION_PERSONS, DEFAULT_HINTS } from "@/app/word-data";

export const genderClass: Record<Article, string> = {
  der: "article-der",
  die: "article-die",
  das: "article-das",
};
export const label = (w: VocabWord) =>
  w.kind === "noun" && w.article ? `${w.article} ${w.german}` : w.german;
export const hasPlural = (w: VocabWord) =>
  w.kind === "noun" && !!w.plural && w.plural !== "—";
export const pluralText = (w: VocabWord) =>
  w.german.includes("(pl.)")
    ? "plural-only"
    : hasPlural(w)
      ? w.plural!
      : "usually no plural";
export const hasConjugation = (w: VocabWord) => Boolean(w.conjugation);
export const conjugationText = (w: VocabWord) =>
  w.conjugation
    ? CONJUGATION_PERSONS.map(
        (person) => `${person} ${w.conjugation![person]}`,
      ).join(" · ")
    : "";
export function germanAnswerText(word: VocabWord) {
  const bare = word.german.replace(/^\(sich\)\s+/i, "");
  return bare === word.german ? word.german : `${bare} / sich ${bare}`;
}
// Built-in hint for a word (Recall only); a personal hint replaces it.
export const defaultHint = (id: string, locale: "en" | "uk") => DEFAULT_HINTS[id]?.[locale] ?? "";
export const isDefaultHint = (id: string, text: string) =>
  !!DEFAULT_HINTS[id] && (text === DEFAULT_HINTS[id].en || text === DEFAULT_HINTS[id].uk);
