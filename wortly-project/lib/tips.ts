// Built-in memory tips for a word: article, word family, separable verb, plural (moved from app/page.tsx). Data: app/tips-data.ts.
import { WORD_FAMILIES, ARTICLE_COMPOUND_TIPS, MASCULINE_PEOPLE, FEMININE_PEOPLE, MASCULINE_TIME, SPECIFIC_MEMORY_TIPS, SEPARABLE_VERBS, SEPARABLE_PREFIXES } from "@/app/tips-data";
import { VocabWord, GOETHE_WORDS } from "@/app/word-data";
import { clean } from "@/lib/answers";

export const WORD_FAMILY_TIPS = WORD_FAMILIES.reduce<Record<string, string>>(
  (tips, family) => {
    family.words.forEach((word) => {
      tips[word] = tips[word]
        ? `${tips[word]} · ${family.tip}`
        : family.tip;
    });
    return tips;
  },
  {},
);
export function articleTip(w: VocabWord) {
  if (w.kind !== "noun" || !w.article) return "";
  if (ARTICLE_COMPOUND_TIPS[w.german])
    return `Article tip: ${ARTICLE_COMPOUND_TIPS[w.german]}`;
  if (w.article === "die" && /(ung|heit|keit|schaft|tät|tion|ik|ei|anz|enz)$/i.test(w.german))
    return "Article tip: this feminine suffix reliably takes die.";
  if (w.article === "das" && /(chen|lein|tum|ment|um|ma)$/i.test(w.german))
    return "Article tip: this neuter suffix reliably takes das.";
  if (w.article === "der" && /(ling|ismus|ich|ig)$/i.test(w.german))
    return "Article tip: this masculine suffix normally takes der.";
  if (w.article === "die" && /in$/i.test(w.german))
    return "Article tip: female person nouns ending in -in take die.";
  if (w.article === "der" && MASCULINE_PEOPLE.has(w.german))
    return "Article tip: male people and male professions normally take der.";
  if (w.article === "die" && FEMININE_PEOPLE.has(w.german))
    return "Article tip: female people and female professions normally take die.";
  if (w.article === "der" && MASCULINE_TIME.has(w.german))
    return "Article tip: seasons, months, and days of the week take der.";
  if (w.article === "der" && ["Regen", "Schnee", "Wind"].includes(w.german))
    return "Article tip: common weather phenomena and winds often take der.";
  if (w.article === "der" && ["Apfel", "Pfirsich"].includes(w.german))
    return "Article tip: many common fruit names are masculine; learn this one with der.";
  if (w.article === "das" && ["Baby", "Kind", "Mädchen"].includes(w.german))
    return "Article tip: words for young people/young beings often take das.";
  const verbMatch = GOETHE_WORDS.some(
    (item) =>
      (item.kind === "verb" || item.kind === "modal verb") &&
      clean(item.german.replace(/^\(sich\)\s*/, "")) === clean(w.german),
  );
  if (w.article === "das" && verbMatch)
    return "Article tip: an infinitive used as a noun is always neuter—use das.";
  if (
    w.article === "die" &&
    /e$/i.test(w.german) &&
    /(n|en)$/i.test(w.plural || "")
  )
    return "Article tip: many nouns ending in -e are feminine and take die.";
  return "";
}
export function builtInTip(w: VocabWord) {
  if (w.family) return w.family;
  const familyTip = WORD_FAMILY_TIPS[w.german] || "";
  const genderTip = articleTip(w);
  const includeFamily = (tip: string) =>
    [familyTip, genderTip, tip].filter(Boolean).join(" · ");
  if (SPECIFIC_MEMORY_TIPS[w.german])
    return includeFamily(SPECIFIC_MEMORY_TIPS[w.german]);
  const german = w.german.replace(/^\(sich\)\s*/, "");
  if (SEPARABLE_VERBS.has(german)) {
    const prefix = SEPARABLE_PREFIXES.find((item) => german.startsWith(item));
    if (prefix)
      return includeFamily(
        `Separable verb: ${prefix}- moves to the end of a main clause.`,
      );
  }
  if (
    w.kind === "noun" &&
    w.article === "die" &&
    /in$/i.test(w.german) &&
    /innen$/i.test(w.plural || "")
  )
    return includeFamily("Plural tip: female nouns ending in -in form the plural with -innen.");
  return includeFamily("");
}
export const memoryTip = (w: VocabWord, personal: Record<string, string>) =>
  personal[w.id]?.trim() || builtInTip(w);
