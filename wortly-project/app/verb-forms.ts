// Curated A1 verb forms. Do not infer strong participles from spelling.
export type PastForm =
  | { kind: "perfekt"; participle: string; auxiliary: "haben" | "sein" }
  | { kind: "preterite"; ich: string; du: string; er: string; wir: string; ihr: string; sie: string };

export const PAST_OF_SEIN: PastForm = {
  kind: "preterite", ich: "war", du: "warst", er: "war",
  wir: "waren", ihr: "wart", sie: "waren",
};
export const PAST_OF_HABEN: PastForm = {
  kind: "preterite", ich: "hatte", du: "hattest", er: "hatte",
  wir: "hatten", ihr: "hattet", sie: "hatten",
};

// Strong, mixed, and auxiliary exceptions. Everything else below is a
// regular verb with a predictable participle (including prefix placement).
const exceptions: Record<string, [string, "haben" | "sein"]> = {
  "(sich) anziehen": ["angezogen", "haben"],
  "(sich) treffen": ["getroffen", "haben"],
  "(sich) waschen": ["gewaschen", "haben"],
  abfahren: ["abgefahren", "sein"],
  abfliegen: ["abgeflogen", "sein"],
  abgeben: ["abgegeben", "haben"],
  anbieten: ["angeboten", "haben"],
  anfangen: ["angefangen", "haben"],
  ankommen: ["angekommen", "sein"],
  anrufen: ["angerufen", "haben"],
  antworten: ["geantwortet", "haben"],
  aufstehen: ["aufgestanden", "sein"],
  aussehen: ["ausgesehen", "haben"],
  aussteigen: ["ausgestiegen", "sein"],
  ausziehen: ["ausgezogen", "haben"],
  beginnen: ["begonnen", "haben"],
  bekommen: ["bekommen", "haben"],
  bitten: ["gebeten", "haben"],
  bleiben: ["geblieben", "sein"],
  bringen: ["gebracht", "haben"],
  einladen: ["eingeladen", "haben"],
  einsteigen: ["eingestiegen", "sein"],
  empfehlen: ["empfohlen", "haben"],
  essen: ["gegessen", "haben"],
  fahren: ["gefahren", "sein"],
  fernsehen: ["ferngesehen", "haben"],
  finden: ["gefunden", "haben"],
  fliegen: ["geflogen", "sein"],
  geben: ["gegeben", "haben"],
  gefallen: ["gefallen", "haben"],
  gehen: ["gegangen", "sein"],
  gewinnen: ["gewonnen", "haben"],
  halten: ["gehalten", "haben"],
  heißen: ["geheißen", "haben"],
  helfen: ["geholfen", "haben"],
  kennen: ["gekannt", "haben"],
  kennenlernen: ["kennengelernt", "haben"],
  kommen: ["gekommen", "sein"],
  laufen: ["gelaufen", "sein"],
  lesen: ["gelesen", "haben"],
  liegen: ["gelegen", "haben"],
  mitbringen: ["mitgebracht", "haben"],
  mitkommen: ["mitgekommen", "sein"],
  mitnehmen: ["mitgenommen", "haben"],
  nehmen: ["genommen", "haben"],
  "Rad fahren": ["Rad gefahren", "sein"],
  riechen: ["gerochen", "haben"],
  scheinen: ["geschienen", "haben"],
  schlafen: ["geschlafen", "haben"],
  schließen: ["geschlossen", "haben"],
  schreiben: ["geschrieben", "haben"],
  schwimmen: ["geschwommen", "sein"],
  sehen: ["gesehen", "haben"],
  "sich ausziehen": ["ausgezogen", "haben"],
  sitzen: ["gesessen", "haben"],
  sprechen: ["gesprochen", "haben"],
  stehen: ["gestanden", "haben"],
  trinken: ["getrunken", "haben"],
  tun: ["getan", "haben"],
  überweisen: ["überwiesen", "haben"],
  umziehen: ["umgezogen", "sein"],
  unterschreiben: ["unterschrieben", "haben"],
  verstehen: ["verstanden", "haben"],
  werden: ["geworden", "sein"],
  wiederholen: ["wiederholt", "haben"],
  wissen: ["gewusst", "haben"],
};

const separable = ["zurück", "fern", "mit", "weg", "auf", "aus", "ein", "vor", "zu", "ab", "an"];
const inseparable = ["be", "emp", "ent", "er", "ge", "miss", "ver", "zer", "über", "unter"];
// Items imported from the original word list that are phrases or adjectives,
// not standalone infinitives for a Perfekt prompt.
const nonInfinitives = new Set([
  "an sein", "auf sein", "aus sein", "geboren", "geschlossen", "gestorben",
  "hinten", "lieber", "verboten", "weg sein", "weh tun", "zu sein", "zufrieden", "zusammen",
]);
const seinWithRegularParticiple = new Set(["reisen", "wandern"]);

export function getPastForm(infinitive: string, kind: string): PastForm | undefined {
  if (infinitive === "sein") return kind === "verb" ? PAST_OF_SEIN : undefined;
  if (infinitive === "haben") return PAST_OF_HABEN;
  if (kind !== "verb" || nonInfinitives.has(infinitive)) return undefined;
  const exception = exceptions[infinitive];
  if (exception) return { kind: "perfekt", participle: exception[0], auxiliary: exception[1] };
  const verb = infinitive.replace(/^\(sich\)\s+|^sich\s+/, "");
  if (!/^[a-zäöüß]+(?:en|ern|eln|n)$/i.test(verb)) return undefined;
  let prefix = "";
  let root = verb;
  for (const candidate of separable) {
    if (root.startsWith(candidate) && root.length > candidate.length + 3) {
      prefix = candidate;
      root = root.slice(candidate.length);
      break;
    }
  }
  const bare = root.endsWith("en") ? root.slice(0, -2) : root.slice(0, -1);
  const ending = /(?:d|t|chn|ffn|gn)$/.test(bare) ? "et" : "t";
  const noGe = root.endsWith("ieren") || (!prefix && inseparable.some((part) => root.startsWith(part)));
  const participle = `${prefix}${noGe ? "" : "ge"}${bare}${ending}`;
  return { kind: "perfekt", participle, auxiliary: seinWithRegularParticiple.has(verb) ? "sein" : "haben" };
}

// Only store present-tense irregularities that need practice. Reflexive
// pronouns are omitted from the answer; the card asks for the verb form.
export const IRREGULAR_PRESENT: Record<string, [string, string, string, string, string, string]> = {
  "(sich) treffen": ["treffe", "triffst", "trifft", "treffen", "trefft", "treffen"],
  "(sich) waschen": ["wasche", "wäschst", "wäscht", "waschen", "wascht", "waschen"],
  abfahren: ["fahre ab", "fährst ab", "fährt ab", "fahren ab", "fahrt ab", "fahren ab"],
  anfangen: ["fange an", "fängst an", "fängt an", "fangen an", "fangt an", "fangen an"],
  aussehen: ["sehe aus", "siehst aus", "sieht aus", "sehen aus", "seht aus", "sehen aus"],
  einladen: ["lade ein", "lädst ein", "lädt ein", "laden ein", "ladet ein", "laden ein"],
  empfehlen: ["empfehle", "empfiehlst", "empfiehlt", "empfehlen", "empfehlt", "empfehlen"],
  essen: ["esse", "isst", "isst", "essen", "esst", "essen"],
  fahren: ["fahre", "fährst", "fährt", "fahren", "fahrt", "fahren"],
  fernsehen: ["sehe fern", "siehst fern", "sieht fern", "sehen fern", "seht fern", "sehen fern"],
  gefallen: ["gefalle", "gefällst", "gefällt", "gefallen", "gefallt", "gefallen"],
  geben: ["gebe", "gibst", "gibt", "geben", "gebt", "geben"],
  haben: ["habe", "hast", "hat", "haben", "habt", "haben"],
  halten: ["halte", "hältst", "hält", "halten", "haltet", "halten"],
  helfen: ["helfe", "hilfst", "hilft", "helfen", "helft", "helfen"],
  laufen: ["laufe", "läufst", "läuft", "laufen", "lauft", "laufen"],
  lesen: ["lese", "liest", "liest", "lesen", "lest", "lesen"],
  mitnehmen: ["nehme mit", "nimmst mit", "nimmt mit", "nehmen mit", "nehmt mit", "nehmen mit"],
  nehmen: ["nehme", "nimmst", "nimmt", "nehmen", "nehmt", "nehmen"],
  "Rad fahren": ["fahre Rad", "fährst Rad", "fährt Rad", "fahren Rad", "fahrt Rad", "fahren Rad"],
  schlafen: ["schlafe", "schläfst", "schläft", "schlafen", "schlaft", "schlafen"],
  sehen: ["sehe", "siehst", "sieht", "sehen", "seht", "sehen"],
  sprechen: ["spreche", "sprichst", "spricht", "sprechen", "sprecht", "sprechen"],
  treffen: ["treffe", "triffst", "trifft", "treffen", "trefft", "treffen"],
  tun: ["tue", "tust", "tut", "tun", "tut", "tun"],
  werden: ["werde", "wirst", "wird", "werden", "werdet", "werden"],
  wissen: ["weiß", "weißt", "weiß", "wissen", "wisst", "wissen"],
  sein: ["bin", "bist", "ist", "sind", "seid", "sind"],
};
