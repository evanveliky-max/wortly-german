// Examples on the Info page. Each `answer` is accepted for its `word` by lib/answers.ts (typing-info.test.ts).
export const UMLAUT_EXAMPLES = [
  { letter: "ä", typed: "ae", word: "spät", answer: "spaet" },
  { letter: "ö", typed: "oe", word: "schön", answer: "schoen" },
  { letter: "ü", typed: "ue", word: "Tür", answer: "tuer" },
  { letter: "ß", typed: "ss", word: "Straße", answer: "strasse" },
];
export const OPTIONAL_EXAMPLES = [
  { rule: "Capital letters", word: "Haus", answer: "haus" },
  { rule: "Accents", word: "Café", answer: "cafe" },
  { rule: "Hyphens", word: "E-Mail", answer: "email" },
  { rule: "Apostrophes", word: "o'clock", answer: "oclock" },
  { rule: "Text in brackets", word: "Eltern (pl.)", answer: "eltern" },
];
