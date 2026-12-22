import type { VocabWord } from "./types";

// Second meanings of words that had two in one entry. Each goes right after the entry named.
export const SPLIT_WORDS: Array<{ after: string; word: VocabWord }> = [
  {
    after: "goethe-noun-bank",
    word: {
      id: "goethe-noun-bank-bench",
      kind: "noun",
      german: "Bank",
      meaning: "bench",
      topic: "Leisure & nature",
      example: "Wir sitzen auf einer Bank im Park.",
      article: "die",
      plural: "Bänke",
    },
  },
  {
    after: "goethe-verb-morgen",
    word: {
      id: "goethe-noun-morgen-morning",
      kind: "noun",
      german: "Morgen",
      meaning: "morning",
      topic: "Time & calendar",
      example: "Am Morgen trinke ich Kaffee.",
      article: "der",
      plural: "Morgen",
    },
  },
  {
    after: "goethe-other-sein",
    word: {
      id: "goethe-other-sein-his",
      kind: "other",
      german: "sein",
      meaning: "his",
      topic: "Grammar helpers",
      example: "Herr Müller ist in seinem Zimmer.",
    },
  },
];
