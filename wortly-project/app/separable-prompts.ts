// Short present-tense sentences for separable verbs in the Goethe A1 word list.
// The first blank is the conjugated verb; the second is the detached prefix.
export type SeparablePrompt = {
  before: string;
  middle: string;
  verb: string;
  prefix: string;
};

export const SEPARABLE_PROMPTS: Record<string, SeparablePrompt> = {
  "(sich) anmelden": { before: "Ich", verb: "melde", middle: "mich heute", prefix: "an" },
  "(sich) anziehen": { before: "Ich", verb: "ziehe", middle: "mich schnell", prefix: "an" },
  "(sich) vorstellen": { before: "Ich", verb: "stelle", middle: "mich kurz", prefix: "vor" },
  abfahren: { before: "Der Zug", verb: "fährt", middle: "um neun Uhr", prefix: "ab" },
  abfliegen: { before: "Das Flugzeug", verb: "fliegt", middle: "um zwölf Uhr", prefix: "ab" },
  abgeben: { before: "Ich", verb: "gebe", middle: "den Schlüssel", prefix: "ab" },
  abholen: { before: "Ich", verb: "hole", middle: "meinen Bruder", prefix: "ab" },
  anbieten: { before: "Ich", verb: "biete", middle: "dir Wasser", prefix: "an" },
  anfangen: { before: "Der Film", verb: "fängt", middle: "um acht Uhr", prefix: "an" },
  ankommen: { before: "Der Zug", verb: "kommt", middle: "pünktlich", prefix: "an" },
  ankreuzen: { before: "Du", verb: "kreuzt", middle: "die Antwort", prefix: "an" },
  anmachen: { before: "Ich", verb: "mache", middle: "das Licht", prefix: "an" },
  anrufen: { before: "Ich", verb: "rufe", middle: "dich", prefix: "an" },
  aufhören: { before: "Wir", verb: "hören", middle: "jetzt", prefix: "auf" },
  aufstehen: { before: "Er", verb: "steht", middle: "um sieben Uhr", prefix: "auf" },
  ausfüllen: { before: "Sie", verb: "füllen", middle: "das Formular", prefix: "aus" },
  ausmachen: { before: "Ich", verb: "mache", middle: "das Licht", prefix: "aus" },
  aussehen: { before: "Du", verb: "siehst", middle: "müde", prefix: "aus" },
  aussteigen: { before: "Wir", verb: "steigen", middle: "an der Haltestelle", prefix: "aus" },
  ausziehen: { before: "Ich", verb: "ziehe", middle: "die Schuhe", prefix: "aus" },
  einkaufen: { before: "Ich", verb: "kaufe", middle: "heute", prefix: "ein" },
  einladen: { before: "Er", verb: "lädt", middle: "seine Freunde", prefix: "ein" },
  einsteigen: { before: "Wir", verb: "steigen", middle: "in den Bus", prefix: "ein" },
  fernsehen: { before: "Er", verb: "sieht", middle: "am Abend", prefix: "fern" },
  mitbringen: { before: "Du", verb: "bringst", middle: "Wasser", prefix: "mit" },
  mitkommen: { before: "Sie", verb: "kommt", middle: "heute", prefix: "mit" },
  mitnehmen: { before: "Er", verb: "nimmt", middle: "den Schirm", prefix: "mit" },
  "sich ausziehen": { before: "Er", verb: "zieht", middle: "sich", prefix: "aus" },
  umziehen: { before: "Wir", verb: "ziehen", middle: "nächste Woche", prefix: "um" },
};
