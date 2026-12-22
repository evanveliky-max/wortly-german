// Word types and the fixed lists: persons of a conjugation, topics.
import type { PastForm } from "../verb-forms";

export type Article = "der" | "die" | "das";
export const CONJUGATION_PERSONS = ["ich","du","er/sie/es","wir","ihr","sie/Sie"] as const;
export type ConjugationPerson = typeof CONJUGATION_PERSONS[number];
export type Conjugation = Record<ConjugationPerson, string>;
export type WordKind = "noun" | "verb" | "modal verb" | "pronoun" | "preposition" | "conjunction" | "phrase" | "other";
export type VocabWord = { id:string; kind:WordKind; german:string; meaning:string; topic:string; example?:string; article?:Article; plural?:string; conjugation?:Conjugation; past?:PastForm; irregularPresent?:boolean; family?:string; custom?:boolean };

export const TOPICS = ["All words","Everyday actions","Everyday communication","Grammar helpers","Modal verbs","People","Home","Food & drink","Travel & directions","Shopping & services","Study & work","Body & health","Time & calendar","Leisure & nature","My words"] as const;
