import type { VocabWord } from "@/app/word-data";

// Answer checking. Pure functions; covered by tests/unit.
export const clean = (s: string) =>
  s
    .normalize("NFC")
    .replace(/[\u00AD\u200B-\u200D\u2060\uFEFF]/g, "")
    .replace(/[\u00A0\u2009\u202F]/g, " ")
    .trim()
    .toLocaleLowerCase("de-DE")
    .replace(/[.,!?()\u2026]/g, "")
    // iPhone "smart punctuation" types curly quotes: doctor’s must match doctor's.
    .replace(/[\u2018\u2019\u201A\u201B\u02BC\u0060\u00B4]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F\u00AB\u00BB]/g, '"')
    .replace(/[\u2010-\u2015\u2212]/g, "-")
    .replaceAll("ä", "ae")
    .replaceAll("ö", "oe")
    .replaceAll("ü", "ue")
    .replaceAll("ß", "ss")
    // Other accents are optional: "cafe" matches "Café". Latin letters only, so й and ї stay letters of their own.
    .normalize("NFD")
    .replace(/(\p{Script=Latin})\p{M}+/gu, "$1")
    .normalize("NFC");
// Hyphens, slashes, apostrophes and quotes are optional too: "E-Mail" is also "email" and "e mail".
const spellings = (value: string) => {
  const plain = clean(value).replace(/['"]/g, "");
  return [" ", ""].map((gap) => plain.replace(/\s*[-/]\s*/g, gap).trim());
};
const sameText = (answer: string, expected: string) => {
  const accepted = spellings(expected);
  return spellings(answer).some((item) => accepted.includes(item));
};
const withoutBrackets = (value: string) => value.replace(/\([^)]*\)/g, "");
export const matchesPlural = (answer: string, w: VocabWord) =>
  (w.plural || "").split("/").some((candidate) => sameText(answer, candidate));
export const matchesConjugation = (answer: string, expected: string) =>
  sameText(answer, expected);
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
  const withoutTo = (value: string) => spellings(value).map((item) => item.replace(/^to\s+/, ""));
  const normalized = (value: string) => withoutTo(withoutBrackets(value));
  // Words in brackets are optional: "(female) partner" accepts "partner" and "female partner".
  const variants = (value: string) => [...normalized(value), ...withoutTo(value)];
  const accepted = new Set(
    expected
      .split(/[,;/]|\bor\b/gi)
      .flatMap(variants)
      .filter(Boolean),
  );
  for (const group of ENGLISH_EQUIVALENTS) {
    const normalizedGroup = group.flatMap(normalized);
    if (normalizedGroup.some((item) => accepted.has(item)))
      normalizedGroup.forEach((item) => accepted.add(item));
  }
  ukrainian
    .split(/[|;]/)
    .flatMap(variants)
    .filter(Boolean)
    .forEach((item) => accepted.add(item));
  const whole = normalized(expected);
  return normalized(answer).some((value) => whole.includes(value) || accepted.has(value));
}
export function matchesGerman(answer: string, word: VocabWord) {
  const german = word.german.trim();
  const accepted = [german];
  // A word and its abbreviation ("circa/ca.", "zum Beispiel/z. B."): either one is enough.
  if (/\/.*\.$/.test(german)) accepted.push(...german.split("/"), german.split("/")[1].replace(/\s/g, ""));
  // Text in brackets is optional: "(sich) anmelden", "Eltern (pl.)", "gern(e)".
  return accepted.some(
    (item) => sameText(answer, item) || sameText(answer, withoutBrackets(item)),
  );
}
