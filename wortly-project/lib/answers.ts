import type { VocabWord } from "@/app/word-data";

// Answer checking. Moved unchanged from app/page.tsx; covered by tests/unit.
export const clean = (s: string) =>
  s
    .trim()
    .toLocaleLowerCase("de-DE")
    .replace(/[.,!?()]/g, "")
    // iPhone "smart punctuation" types curly quotes: doctor’s must match doctor's.
    .replace(/[\u2018\u2019\u201A\u201B\u02BC\u0060\u00B4]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replaceAll("ä", "ae")
    .replaceAll("ö", "oe")
    .replaceAll("ü", "ue")
    .replaceAll("ß", "ss");
export const matchesPlural = (answer: string, w: VocabWord) =>
  (w.plural || "")
    .split("/")
    .map(clean)
    .some((candidate) => candidate === clean(answer));
export const matchesConjugation = (answer: string, expected: string) =>
  clean(answer) === clean(expected);
export const ENGLISH_EQUIVALENTS = [
  ["flat", "apartment"],
  ["lift", "elevator"],
  ["shop", "store"],
  ["film", "movie"],
  ["holiday", "vacation"],
  ["mobile telephone", "mobile phone", "cell phone", "phone"],
  ["motorway", "highway", "freeway"],
  ["hgv", "truck", "lorry"],
  ["aeroplane", "airplane", "plane"],
  ["bicycle", "bike"],
  ["fridge", "refrigerator"],
  ["till", "checkout", "cash desk", "cash register"],
  ["postcode", "zip code", "postal code"],
  ["football", "soccer"],
  ["chips", "fries", "french fries"],
  ["bill", "check", "invoice"],
  ["toilet", "restroom", "bathroom", "lavatory"],
  ["train station", "railway station"],
  ["surname", "last name", "family name"],
  ["first name", "given name"],
  ["car", "automobile"],
  ["doctor", "physician"],
  ["pub", "bar"],
  ["present", "gift"],
  ["also", "too"],
  ["well known", "well-known", "famous", "known"],
  ["look forward", "look forward to"],
  ["introduce", "introduce oneself", "introduce yourself"],
  ["be allowed", "be allowed to"],
  ["be able", "be able to"],
  ["would like", "would like to"],
  ["photograph", "photo"],
  ["identity card", "id card", "id"],
  ["advert", "ad", "advertisement"],
  ["ball-point pen", "ballpoint pen", "pen"],
  ["clothes", "clothing"],
  ["ill", "sick"],
  ["examination", "exam"],
  ["grandmother", "grandma"],
  ["grandfather", "grandpa"],
  ["a little", "a bit"],
  ["tram", "streetcar"],
  ["email", "e-mail"],
  ["colour", "color"],
  ["favourite", "favorite"],
];
export function matchesMeaning(answer: string, expected: string, ukrainian = "") {
  const withoutTo = (value: string) => clean(value).replace(/^to\s+/, "");
  const normalized = (value: string) => withoutTo(value.replace(/\([^)]*\)/g, ""));
  // Words in brackets are optional: "(female) partner" accepts "partner" and "female partner".
  const variants = (value: string) => [normalized(value), withoutTo(value)];
  const accepted = new Set(
    expected
      .split(/[,;/]|\bor\b/gi)
      .flatMap(variants)
      .filter(Boolean),
  );
  for (const group of ENGLISH_EQUIVALENTS) {
    const normalizedGroup = group.map(normalized);
    if (normalizedGroup.some((item) => accepted.has(item)))
      normalizedGroup.forEach((item) => accepted.add(item));
  }
  ukrainian
    .split(/[|;]/)
    .flatMap(variants)
    .filter(Boolean)
    .forEach((item) => accepted.add(item));
  const value = normalized(answer);
  return value === normalized(expected) || accepted.has(value);
}
export function matchesGerman(answer: string, word: VocabWord) {
  if (clean(answer) === clean(word.german)) return true;
  if (!/^\(sich\)\s+/i.test(word.german.trim())) return false;
  const withoutReflexive = (value: string) =>
    clean(value).replace(/^sich\s+/, "");
  return withoutReflexive(answer) === withoutReflexive(word.german);
}
