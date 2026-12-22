// Built-in memory tips for a word: article, word family, separable verb, plural (moved from app/page.tsx). Data: app/tips-data.ts.
import { MASCULINE_TOOLS, WORD_FAMILIES, ARTICLE_COMPOUND_TIPS, MASCULINE_PEOPLE, FEMININE_PEOPLE, MASCULINE_TIME, SPECIFIC_MEMORY_TIPS, SEPARABLE_VERBS, SEPARABLE_PREFIXES } from "@/app/tips-data";
import { WORD_TIPS } from "@/app/word-tips";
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
// "Leute (pl.)", "gern(e)" and "(sich) treffen" are looked up as Leute, gern and treffen.
const tipKey = (german: string) => german.replace(/\(.*?\)/g, "").replace(/^\s*sich\s+/, "").trim();
// Endings that decide the article, longest first; "always" only where A1 words have no exceptions.
const ARTICLE_ENDINGS: Array<[article: string, ending: RegExp, always: boolean]> = [
  ["die", /(heit|keit|schaft|tät)$/i, true],
  ["die", /(ung|ion|ik|ei|anz|enz|ur)$/i, false],
  ["das", /(chen|lein)$/i, true],
  ["das", /(ment|um|ma)$/i, false],
  ["der", /(ling|ismus|ich|ig)$/i, false],
];
// Verbs by their plain text, once: every das noun is looked up here (das Essen, das Leben).
const VERBS = new Set(
  GOETHE_WORDS.filter((item) => item.kind === "verb" || item.kind === "modal verb").map((item) =>
    clean(item.german.replace(/^\(sich\)\s*/, "")),
  ),
);
export function articleTip(w: VocabWord) {
  if (w.kind !== "noun" || !w.article) return "";
  if (ARTICLE_COMPOUND_TIPS[w.german])
    return `Article tip: ${ARTICLE_COMPOUND_TIPS[w.german]}`;
  for (const [article, ending, always] of ARTICLE_ENDINGS) {
    const match = w.article === article && w.german.match(ending);
    if (match) return `Article tip: nouns ending in -${match[1]} ${always ? "always" : "usually"} take ${article}.`;
  }
  if (w.article === "der" && MASCULINE_TOOLS.has(w.german))
    return "Article tip: names of tools and machines ending in -er take der.";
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
  if (w.article === "das" && VERBS.has(clean(w.german)))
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
  const german = tipKey(w.german);
  const family = WORD_FAMILY_TIPS[german] || "";
  // "Compound: der Brief + die Marke → die Briefmarke." already explains the article.
  const gender = family.includes("Compound:") && family.includes(`→ ${w.article} ${w.german}.`) ? "" : articleTip(w);
  const prefix = SEPARABLE_VERBS.has(german) && SEPARABLE_PREFIXES.find((item) => german.startsWith(item));
  return [
    family,
    gender,
    WORD_TIPS[w.id]?.[0] ?? SPECIFIC_MEMORY_TIPS[german] ?? "",
    prefix ? `Separable verb: ${prefix}- moves to the end of a main clause.` : "",
    w.kind === "noun" && w.article === "die" && /in$/i.test(german) && /innen$/i.test(w.plural || "")
      ? "Plural tip: female nouns ending in -in form the plural with -innen."
      : "",
  ].filter(Boolean).join(" · ");
}
export const memoryTip = (w: VocabWord, personal: Record<string, string>) =>
  personal[w.id]?.trim() || builtInTip(w);
