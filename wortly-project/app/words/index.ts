// The vocabulary: assembles GOETHE_WORDS from the source list and its corrections. The rest of the app imports
// it through app/word-data.ts.
import { IRREGULAR_PRESENT, getPastForm } from "../verb-forms";
import { CONJUGATION_PERSONS, type Conjugation, type VocabWord } from "./types";
import { SOURCE_WORDS } from "./source-words";
import { WORD_FIXES } from "./word-fixes";
import { MEANING_FIXES } from "./meaning-fixes";
import { TOPIC_FIXES } from "./topic-fixes";
import { SPLIT_WORDS } from "./split-words";

export * from "./types";
export { DEFAULT_HINTS } from "./default-hints";

export const GOETHE_WORDS: VocabWord[] = SOURCE_WORDS
  .filter((word) => word.id !== "goethe-noun-frauen")
  .flatMap((word) => [word, ...SPLIT_WORDS.filter((s) => s.after === word.id).map((s) => s.word)])
  .map((word): VocabWord => {
    const fixed = { ...word, ...WORD_FIXES[word.id], ...(MEANING_FIXES[word.id] ? { meaning: MEANING_FIXES[word.id][0] } : {}), ...(TOPIC_FIXES[word.id] ? { topic: TOPIC_FIXES[word.id] } : {}) };
    const kind = fixed.topic === "Modal verbs" ? "modal verb" : fixed.kind;
    // Verb forms only for verbs: "sein" (his) must not get the forms of "sein" (to be).
    const irregular = kind === "verb" || kind === "modal verb" ? IRREGULAR_PRESENT[fixed.german] : undefined;
    return {
      ...fixed,
      kind,
      ...(irregular ? {
        conjugation: Object.fromEntries(CONJUGATION_PERSONS.map((person, i) => [person, irregular[i]])) as Conjugation,
        irregularPresent: true,
      } : {}),
      past: getPastForm(fixed.german, kind),
    };
  });
