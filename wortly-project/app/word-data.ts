import { IRREGULAR_PRESENT, getPastForm, PastForm } from "./verb-forms";

export type Article = "der" | "die" | "das";
export const CONJUGATION_PERSONS = ["ich","du","er/sie/es","wir","ihr","sie/Sie"] as const;
export type ConjugationPerson = typeof CONJUGATION_PERSONS[number];
export type Conjugation = Record<ConjugationPerson, string>;
export type WordKind = "noun" | "verb" | "modal verb" | "pronoun" | "preposition" | "conjunction" | "phrase" | "other";
export type VocabWord = { id:string; kind:WordKind; german:string; meaning:string; topic:string; example?:string; article?:Article; plural?:string; conjugation?:Conjugation; past?:PastForm; irregularPresent?:boolean; family?:string; custom?:boolean };

export const TOPICS = ["All words","Everyday actions","Everyday communication","Grammar helpers","Modal verbs","People","Home","Food & drink","Travel & directions","Shopping & services","Study & work","Body & health","Time & calendar","Leisure & nature","My words"] as const;

const SOURCE_WORDS: VocabWord[] = [
  {
    "id": "goethe-noun-kreditkarte",
    "kind": "noun",
    "german": "Kreditkarte",
    "meaning": "credit card",
    "topic": "Shopping & services",
    "example": "Kann ich auch mit Karte (be-) zahlen?",
    "article": "die",
    "plural": "Kreditkarten"
  },
  {
    "id": "goethe-verb-sich-anmelden",
    "kind": "verb",
    "german": "(sich) anmelden",
    "meaning": "to register",
    "topic": "Everyday actions",
    "example": "Wo kann ich mich anmelden?"
  },
  {
    "id": "goethe-verb-sich-anziehen",
    "kind": "verb",
    "german": "(sich) anziehen",
    "meaning": "to get dressed",
    "topic": "Everyday actions",
    "example": "Ich muss mich noch anziehen."
  },
  {
    "id": "goethe-verb-sich-duschen",
    "kind": "verb",
    "german": "(sich) duschen",
    "meaning": "to shower",
    "topic": "Home",
    "example": "Ich bade nicht so gern, ich dusche lieber."
  },
  {
    "id": "goethe-verb-sich-freuen",
    "kind": "verb",
    "german": "(sich) freuen",
    "meaning": "to look forward",
    "topic": "Leisure & nature",
    "example": "Ich freue mich auf den Urlaub."
  },
  {
    "id": "goethe-verb-sich-treffen",
    "kind": "verb",
    "german": "(sich) treffen",
    "meaning": "to meet",
    "topic": "Everyday actions",
    "example": "Ich treffe in der Stadt einen Kollegen."
  },
  {
    "id": "goethe-verb-sich-vorstellen",
    "kind": "verb",
    "german": "(sich) vorstellen",
    "meaning": "to introduce",
    "topic": "Study & work",
    "example": "Wir wollen uns kennenlernen. Können Sie sich bitte vorstellen?"
  },
  {
    "id": "goethe-verb-sich-waschen",
    "kind": "verb",
    "german": "(sich) waschen",
    "meaning": "to wash",
    "topic": "Everyday actions",
    "example": "Wo kann ich mir die Hände waschen?"
  },
  {
    "id": "goethe-preposition-ab",
    "kind": "preposition",
    "german": "ab",
    "meaning": "from / starting",
    "topic": "Study & work",
    "example": "Ab morgen muss ich arbeiten."
  },
  {
    "id": "goethe-conjunction-aber",
    "kind": "conjunction",
    "german": "aber",
    "meaning": "but",
    "topic": "Study & work",
    "example": "Ich bin oft im Büro, aber nur für wenige Stunden."
  },
  {
    "id": "goethe-verb-abfahren",
    "kind": "verb",
    "german": "abfahren",
    "meaning": "to depart",
    "topic": "Travel & directions",
    "example": "Wir fahren um zwölf Uhr ab."
  },
  {
    "id": "goethe-noun-abfahrt",
    "kind": "noun",
    "german": "Abfahrt",
    "meaning": "departure",
    "topic": "Travel & directions",
    "example": "Vor der Abfahrt rufe ich an.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-verb-abfliegen",
    "kind": "verb",
    "german": "abfliegen",
    "meaning": "to depart (by air)",
    "topic": "Everyday actions",
    "example": "Wann fliegst du ab?"
  },
  {
    "id": "goethe-noun-abflug",
    "kind": "noun",
    "german": "Abflug",
    "meaning": "(flight) departure",
    "topic": "Travel & directions",
    "example": "Der Abflug ist um 11.20 Uhr.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-verb-abgeben",
    "kind": "verb",
    "german": "abgeben",
    "meaning": "to hand in / give back",
    "topic": "Everyday actions",
    "example": "Ich muss meine Schlüssel abgeben."
  },
  {
    "id": "goethe-verb-abholen",
    "kind": "verb",
    "german": "abholen",
    "meaning": "to pick up",
    "topic": "Everyday actions",
    "example": "Wir müssen noch meinen Bruder abholen."
  },
  {
    "id": "goethe-noun-absender",
    "kind": "noun",
    "german": "Absender",
    "meaning": "sender",
    "topic": "Everyday communication",
    "example": "Da ist ein Brief für dich ohne Absender.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-other-achtung",
    "kind": "other",
    "german": "Achtung",
    "meaning": "attention / watch out",
    "topic": "Everyday communication",
    "example": "Achtung! Das dürfen Sie nicht tun."
  },
  {
    "id": "goethe-other-all",
    "kind": "other",
    "german": "all-",
    "meaning": "all / everything",
    "topic": "Everyday communication",
    "example": "Das ist alles."
  },
  {
    "id": "goethe-other-allein",
    "kind": "other",
    "german": "allein",
    "meaning": "alone",
    "topic": "Everyday communication",
    "example": "Er kommt allein."
  },
  {
    "id": "goethe-conjunction-also",
    "kind": "conjunction",
    "german": "also",
    "meaning": "so / therefore",
    "topic": "Grammar helpers",
    "example": "Also, es ist so."
  },
  {
    "id": "goethe-other-alt",
    "kind": "other",
    "german": "alt",
    "meaning": "old",
    "topic": "Everyday communication",
    "example": "Wie alt sind Sie?"
  },
  {
    "id": "goethe-noun-alter",
    "kind": "noun",
    "german": "Alter",
    "meaning": "age",
    "topic": "Time & calendar",
    "example": "Alter: 26 Jahre.",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-preposition-an",
    "kind": "preposition",
    "german": "an",
    "meaning": "at / on / to",
    "topic": "Travel & directions",
    "example": "Wir treffen uns am Bahnhof."
  },
  {
    "id": "goethe-verb-an-sein",
    "kind": "verb",
    "german": "an sein",
    "meaning": "to be (switched) on / to be on",
    "topic": "Home",
    "example": "Heute Nacht war das Licht an."
  },
  {
    "id": "goethe-verb-anbieten",
    "kind": "verb",
    "german": "anbieten",
    "meaning": "to offer",
    "topic": "Everyday actions",
    "example": "Was darf ich dir anbieten?"
  },
  {
    "id": "goethe-other-ander",
    "kind": "other",
    "german": "ander-",
    "meaning": "other",
    "topic": "Everyday communication",
    "example": "Ich möchte die andere."
  },
  {
    "id": "goethe-noun-anfang",
    "kind": "noun",
    "german": "Anfang",
    "meaning": "beginning",
    "topic": "Leisure & nature",
    "example": "Wir machen Anfang Juli Urlaub.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-verb-anfangen",
    "kind": "verb",
    "german": "anfangen",
    "meaning": "to begin",
    "topic": "Everyday actions",
    "example": "Der Unterricht fängt gleich an."
  },
  {
    "id": "goethe-noun-angebot",
    "kind": "noun",
    "german": "Angebot",
    "meaning": "offer",
    "topic": "Time & calendar",
    "example": "Heute sind Sportschuhe im Angebot.",
    "article": "das",
    "plural": "Angebote"
  },
  {
    "id": "goethe-verb-anklicken",
    "kind": "verb",
    "german": "anklicken",
    "meaning": "to click",
    "topic": "Everyday actions",
    "example": "Da musst du dieses Wort anklicken."
  },
  {
    "id": "goethe-verb-ankommen",
    "kind": "verb",
    "german": "ankommen",
    "meaning": "to arrive",
    "topic": "Travel & directions",
    "example": "Wann kommt dieser Zug in Hamburg an?"
  },
  {
    "id": "goethe-verb-ankreuzen",
    "kind": "verb",
    "german": "ankreuzen",
    "meaning": "to tick / check",
    "topic": "Study & work",
    "example": "Auf dem Formular müssen Sie etwas ankreuzen."
  },
  {
    "id": "goethe-noun-ankunft",
    "kind": "noun",
    "german": "Ankunft",
    "meaning": "arrival",
    "topic": "Travel & directions",
    "example": "Auf diesem Plan steht die Ankunft der Züge.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-verb-anmachen",
    "kind": "verb",
    "german": "anmachen",
    "meaning": "to switch on",
    "topic": "Home",
    "example": "Mach bitte das Licht an!"
  },
  {
    "id": "goethe-noun-anmeldung",
    "kind": "noun",
    "german": "Anmeldung",
    "meaning": "registration",
    "topic": "Everyday communication",
    "example": "Eine Anmeldung ist nicht mehr möglich.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-noun-anrede",
    "kind": "noun",
    "german": "Anrede",
    "meaning": "salutation",
    "topic": "Everyday communication",
    "example": "Schreiben Sie auch eine Anrede.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-noun-anruf",
    "kind": "noun",
    "german": "Anruf",
    "meaning": "phone call",
    "topic": "Everyday communication",
    "example": "Sie bekommt viele Anrufe.",
    "article": "der",
    "plural": "Anrufe"
  },
  {
    "id": "goethe-noun-anrufbeantworter",
    "kind": "noun",
    "german": "Anrufbeantworter",
    "meaning": "answering machine",
    "topic": "Everyday communication",
    "example": "Sprechen Sie auf den Anrufbeantworter.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-verb-anrufen",
    "kind": "verb",
    "german": "anrufen",
    "meaning": "to call",
    "topic": "People",
    "example": "Peter ruft seine Freundin an."
  },
  {
    "id": "goethe-noun-ansage",
    "kind": "noun",
    "german": "Ansage",
    "meaning": "announcement",
    "topic": "Everyday communication",
    "example": "Hören Sie auf die Ansagen.",
    "article": "die",
    "plural": "Ansagen"
  },
  {
    "id": "goethe-noun-anschluss",
    "kind": "noun",
    "german": "Anschluss",
    "meaning": "connection",
    "topic": "People",
    "example": "In Mannheim haben Sie Anschluss nach Saarbrücken.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-noun-antwort",
    "kind": "noun",
    "german": "Antwort",
    "meaning": "answer",
    "topic": "Everyday communication",
    "example": "Er gibt leider keine Antwort.",
    "article": "die",
    "plural": "Antworten"
  },
  {
    "id": "goethe-verb-antworten",
    "kind": "verb",
    "german": "antworten",
    "meaning": "to answer",
    "topic": "Everyday actions",
    "example": "Er antwortet nicht."
  },
  {
    "id": "goethe-noun-anzeige",
    "kind": "noun",
    "german": "Anzeige",
    "meaning": "advert",
    "topic": "Time & calendar",
    "example": "Ich habe Ihre Anzeige in der Zeitung gelesen.",
    "article": "die",
    "plural": "Anzeigen"
  },
  {
    "id": "goethe-noun-apartment",
    "kind": "noun",
    "german": "Apartment",
    "meaning": "apartment",
    "topic": "Home",
    "example": "Wir haben ein Apartment gemietet.",
    "article": "das",
    "plural": "Apartments"
  },
  {
    "id": "goethe-noun-apfel",
    "kind": "noun",
    "german": "Apfel",
    "meaning": "apple",
    "topic": "Food & drink",
    "example": "Ein Pfund Äpfel bitte.",
    "article": "der",
    "plural": "Äpfel"
  },
  {
    "id": "goethe-noun-appetit",
    "kind": "noun",
    "german": "Appetit",
    "meaning": "…",
    "topic": "Everyday communication",
    "example": "Guten Appetit!",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-noun-arbeit",
    "kind": "noun",
    "german": "Arbeit",
    "meaning": "work",
    "topic": "Study & work",
    "example": "Mein Bruder sucht Arbeit.",
    "article": "die",
    "plural": "Arbeiten"
  },
  {
    "id": "goethe-verb-arbeiten",
    "kind": "verb",
    "german": "arbeiten",
    "meaning": "to work",
    "topic": "Study & work",
    "example": "Wo arbeiten Sie?"
  },
  {
    "id": "goethe-other-arbeitslos",
    "kind": "other",
    "german": "arbeitslos",
    "meaning": "unemployed",
    "topic": "Study & work",
    "example": "Es gibt bei uns viele Leute, die schon lange arbeitslos sind."
  },
  {
    "id": "goethe-noun-arbeitsplatz",
    "kind": "noun",
    "german": "Arbeitsplatz",
    "meaning": "workplace",
    "topic": "Study & work",
    "example": "An meinem Arbeitsplatz fehlt ein Drucker.",
    "article": "der",
    "plural": "Arbeitsplätze"
  },
  {
    "id": "goethe-noun-arm",
    "kind": "noun",
    "german": "Arm",
    "meaning": "arm",
    "topic": "Body & health",
    "example": "Mein Arm tut weh.",
    "article": "der",
    "plural": "Arme"
  },
  {
    "id": "goethe-noun-arzt",
    "kind": "noun",
    "german": "Arzt",
    "meaning": "doctor",
    "topic": "Body & health",
    "example": "Morgen habe ich einen Termin bei meiner Ärztin.",
    "article": "der",
    "plural": "Ärzte"
  },
  {
    "id": "goethe-other-auch",
    "kind": "other",
    "german": "auch",
    "meaning": "also",
    "topic": "Everyday communication",
    "example": "Ich bin auch Spanier."
  },
  {
    "id": "goethe-preposition-auf",
    "kind": "preposition",
    "german": "auf",
    "meaning": "on / until / in",
    "topic": "Travel & directions",
    "example": "Die Kinder spielen auf der Straße."
  },
  {
    "id": "goethe-verb-auf-sein",
    "kind": "verb",
    "german": "auf sein",
    "meaning": "to be open",
    "topic": "Home",
    "example": "Du brauchst den Schlüssel nicht. Die Wohnung ist auf."
  },
  {
    "id": "goethe-noun-aufgabe",
    "kind": "noun",
    "german": "Aufgabe",
    "meaning": "task",
    "topic": "Study & work",
    "example": "Das ist eine schwere Aufgabe.",
    "article": "die",
    "plural": "Aufgaben"
  },
  {
    "id": "goethe-verb-aufhören",
    "kind": "verb",
    "german": "aufhören",
    "meaning": "to end",
    "topic": "Study & work",
    "example": "Der Kurs hört in einer Woche auf."
  },
  {
    "id": "goethe-verb-aufstehen",
    "kind": "verb",
    "german": "aufstehen",
    "meaning": "to get up",
    "topic": "Time & calendar",
    "example": "Ich muss immer um vier Uhr aufstehen."
  },
  {
    "id": "goethe-noun-aufzug",
    "kind": "noun",
    "german": "Aufzug",
    "meaning": "lift",
    "topic": "Travel & directions",
    "example": "In diesem Haus gibt es keinen Aufzug.",
    "article": "der",
    "plural": "Aufzüge"
  },
  {
    "id": "goethe-noun-auge",
    "kind": "noun",
    "german": "Auge",
    "meaning": "eye",
    "topic": "Everyday communication",
    "example": "Er hat blaue Augen.",
    "article": "das",
    "plural": "Augen"
  },
  {
    "id": "goethe-preposition-aus",
    "kind": "preposition",
    "german": "aus",
    "meaning": "from",
    "topic": "Grammar helpers",
    "example": "Er kommt aus Brasilien."
  },
  {
    "id": "goethe-verb-aus-sein",
    "kind": "verb",
    "german": "aus sein",
    "meaning": "to be (switched) off / to be out",
    "topic": "Home",
    "example": "Das Licht ist aus."
  },
  {
    "id": "goethe-noun-ausflug",
    "kind": "noun",
    "german": "Ausflug",
    "meaning": "excursion",
    "topic": "Travel & directions",
    "example": "Morgen machen wir einen Ausflug nach Heidelberg.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-verb-ausfüllen",
    "kind": "verb",
    "german": "ausfüllen",
    "meaning": "to fill out",
    "topic": "Study & work",
    "example": "Füllen Sie bitte dieses Formular aus."
  },
  {
    "id": "goethe-noun-ausgang",
    "kind": "noun",
    "german": "Ausgang",
    "meaning": "exit",
    "topic": "Everyday communication",
    "example": "Wo ist der Ausgang?",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-noun-auskunft",
    "kind": "noun",
    "german": "Auskunft",
    "meaning": "information/details",
    "topic": "Everyday communication",
    "example": "Können Sie mir eine Auskunft geben?",
    "article": "die",
    "plural": "Auskünfte"
  },
  {
    "id": "goethe-noun-ausland",
    "kind": "noun",
    "german": "Ausland",
    "meaning": "abroad/overseas",
    "topic": "Travel & directions",
    "example": "Fahren Sie ins Ausland?",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-noun-ausländer",
    "kind": "noun",
    "german": "Ausländer",
    "meaning": "foreigner",
    "topic": "Everyday communication",
    "example": "Sind Sie Ausländerin?",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-other-ausländisch",
    "kind": "other",
    "german": "ausländisch",
    "meaning": "foreign",
    "topic": "Shopping & services",
    "example": "Leider habe ich nur ausländisches Geld."
  },
  {
    "id": "goethe-verb-ausmachen",
    "kind": "verb",
    "german": "ausmachen",
    "meaning": "to switch off",
    "topic": "Home",
    "example": "Mach bitte das Licht aus!"
  },
  {
    "id": "goethe-noun-aussage",
    "kind": "noun",
    "german": "Aussage",
    "meaning": "statement",
    "topic": "Everyday communication",
    "example": "Ist die Aussage richtig oder falsch?",
    "article": "die",
    "plural": "Aussagen"
  },
  {
    "id": "goethe-verb-aussehen",
    "kind": "verb",
    "german": "aussehen",
    "meaning": "to look",
    "topic": "Everyday actions",
    "example": "Das sieht schön aus."
  },
  {
    "id": "goethe-verb-aussteigen",
    "kind": "verb",
    "german": "aussteigen",
    "meaning": "to alight",
    "topic": "Everyday actions",
    "example": "Wo muss ich aussteigen?"
  },
  {
    "id": "goethe-noun-ausweis",
    "kind": "noun",
    "german": "Ausweis",
    "meaning": "identity card",
    "topic": "Everyday communication",
    "example": "Hier ist mein Ausweis.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-verb-ausziehen",
    "kind": "verb",
    "german": "ausziehen",
    "meaning": "to take off",
    "topic": "Everyday actions",
    "example": "Zieh die Schuhe aus, bitte!"
  },
  {
    "id": "goethe-noun-auto",
    "kind": "noun",
    "german": "Auto",
    "meaning": "car",
    "topic": "Everyday communication",
    "example": "Er kommt mit dem Auto.",
    "article": "das",
    "plural": "Autos"
  },
  {
    "id": "goethe-noun-autobahn",
    "kind": "noun",
    "german": "Autobahn",
    "meaning": "motorway",
    "topic": "Travel & directions",
    "example": "Wo geht‘s hier bitte zur Autobahn?",
    "article": "die",
    "plural": "Autobahnen"
  },
  {
    "id": "goethe-noun-automat",
    "kind": "noun",
    "german": "Automat",
    "meaning": "machine",
    "topic": "Travel & directions",
    "example": "Die Fahrkarten gibt es nur am Automaten.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-other-automatisch",
    "kind": "other",
    "german": "automatisch",
    "meaning": "automatic",
    "topic": "Everyday communication",
    "example": "Du musst nichts machen. Das geht automatisch."
  },
  {
    "id": "goethe-noun-baby",
    "kind": "noun",
    "german": "Baby",
    "meaning": "baby",
    "topic": "People",
    "example": "Mein Kind ist noch ein Baby.",
    "article": "das",
    "plural": "Babys"
  },
  {
    "id": "goethe-noun-bäckerei",
    "kind": "noun",
    "german": "Bäckerei",
    "meaning": "bakery",
    "topic": "Everyday communication",
    "example": "Ich geh mal schnell zur Bäckerei.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-noun-bad",
    "kind": "noun",
    "german": "Bad",
    "meaning": "bathroom",
    "topic": "Everyday communication",
    "example": "Wir haben kein großes Bad.",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-verb-baden",
    "kind": "verb",
    "german": "baden",
    "meaning": "to bathe",
    "topic": "Home",
    "example": "Ich bade nicht so gern, ich dusche lieber."
  },
  {
    "id": "goethe-noun-bahn",
    "kind": "noun",
    "german": "Bahn",
    "meaning": "train",
    "topic": "Travel & directions",
    "example": "Wir fahren lieber mit der Bahn.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-noun-bahnhof",
    "kind": "noun",
    "german": "Bahnhof",
    "meaning": "train station",
    "topic": "Travel & directions",
    "example": "Komme ich hier zum Bahnhof?",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-noun-bahnsteig",
    "kind": "noun",
    "german": "Bahnsteig",
    "meaning": "platform",
    "topic": "Travel & directions",
    "example": "Auf welchem Bahnsteig fährt der Zug?",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-other-bald",
    "kind": "other",
    "german": "bald",
    "meaning": "soon",
    "topic": "Everyday communication",
    "example": "Ich komme bald."
  },
  {
    "id": "goethe-noun-balkon",
    "kind": "noun",
    "german": "Balkon",
    "meaning": "balcony",
    "topic": "Home",
    "example": "Die Wohnung hat auch einen kleinen Balkon.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-noun-banane",
    "kind": "noun",
    "german": "Banane",
    "meaning": "banana",
    "topic": "Everyday communication",
    "example": "Drei Bananen, bitte!",
    "article": "die",
    "plural": "Bananen"
  },
  {
    "id": "goethe-noun-bank",
    "kind": "noun",
    "german": "Bank",
    "meaning": "bank / bench",
    "topic": "Shopping & services",
    "example": "Die Bank schließt schon um vier Uhr.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-other-bar",
    "kind": "other",
    "german": "bar",
    "meaning": "cash",
    "topic": "Shopping & services",
    "example": "Muss ich bar zahlen oder geht‘s auch mit Karte?"
  },
  {
    "id": "goethe-noun-bauch",
    "kind": "noun",
    "german": "Bauch",
    "meaning": "stomach",
    "topic": "Body & health",
    "example": "Seit gestern tut mir der Bauch weh.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-noun-baum",
    "kind": "noun",
    "german": "Baum",
    "meaning": "tree",
    "topic": "Travel & directions",
    "example": "Vorsicht, fahr nicht an den Baum!",
    "article": "der",
    "plural": "Bäume"
  },
  {
    "id": "goethe-noun-beamte",
    "kind": "noun",
    "german": "Beamte",
    "meaning": "official",
    "topic": "Everyday communication",
    "example": "Fragen Sie die Beamtin an Schalter acht!",
    "article": "der",
    "plural": "Beamten"
  },
  {
    "id": "goethe-verb-bedeuten",
    "kind": "verb",
    "german": "bedeuten",
    "meaning": "to mean",
    "topic": "Everyday actions",
    "example": "Was bedeutet das Wort?"
  },
  {
    "id": "goethe-verb-beginnen",
    "kind": "verb",
    "german": "beginnen",
    "meaning": "to begin",
    "topic": "Time & calendar",
    "example": "Das Spiel beginnt um 15.30 Uhr."
  },
  {
    "id": "goethe-preposition-bei",
    "kind": "preposition",
    "german": "bei",
    "meaning": "next to / at / for",
    "topic": "Grammar helpers",
    "example": "Offenbach liegt bei Frankfurt."
  },
  {
    "id": "goethe-other-bei-uns",
    "kind": "other",
    "german": "bei uns",
    "meaning": "here / where we are",
    "topic": "Time & calendar",
    "example": "Bei uns regnet es heute."
  },
  {
    "id": "goethe-other-beide",
    "kind": "other",
    "german": "beide",
    "meaning": "both",
    "topic": "Study & work",
    "example": "Beide Eltern arbeiten."
  },
  {
    "id": "goethe-noun-bein",
    "kind": "noun",
    "german": "Bein",
    "meaning": "leg",
    "topic": "Body & health",
    "example": "Mein rechtes Bein tut weh.",
    "article": "das",
    "plural": "Beine"
  },
  {
    "id": "goethe-noun-beispiel",
    "kind": "noun",
    "german": "Beispiel",
    "meaning": "example",
    "topic": "Everyday communication",
    "example": "Kannst du mir ein Beispiel sagen?",
    "article": "das",
    "plural": "Beispiele"
  },
  {
    "id": "goethe-other-bekannt",
    "kind": "other",
    "german": "bekannt",
    "meaning": "well known",
    "topic": "Everyday communication",
    "example": "Picasso ist sehr bekannt."
  },
  {
    "id": "goethe-verb-bekommen",
    "kind": "verb",
    "german": "bekommen",
    "meaning": "to receive / to have / to get",
    "topic": "Everyday actions",
    "example": "Haben Sie meinen Brief bekommen?"
  },
  {
    "id": "goethe-verb-benutzen",
    "kind": "verb",
    "german": "benutzen",
    "meaning": "to use",
    "topic": "Everyday actions",
    "example": "Die Aufzüge bitte nicht benutzen!"
  },
  {
    "id": "goethe-noun-beruf",
    "kind": "noun",
    "german": "Beruf",
    "meaning": "profession / occupation",
    "topic": "Study & work",
    "example": "Was sind Sie von Beruf?",
    "article": "der",
    "plural": "Berufe"
  },
  {
    "id": "goethe-other-besetzt",
    "kind": "other",
    "german": "besetzt",
    "meaning": "busy / taken",
    "topic": "Everyday communication",
    "example": "Die Nummer ist immer besetzt."
  },
  {
    "id": "goethe-verb-besichtigen",
    "kind": "verb",
    "german": "besichtigen",
    "meaning": "to visit",
    "topic": "Everyday actions",
    "example": "Ich möchte gern den Dom besichtigen."
  },
  {
    "id": "goethe-other-besser",
    "kind": "other",
    "german": "besser",
    "meaning": "better",
    "topic": "Home",
    "example": "Es geht mir schon besser."
  },
  {
    "id": "goethe-other-best",
    "kind": "other",
    "german": "best-",
    "meaning": "best",
    "topic": "Time & calendar",
    "example": "Am besten treffen wir uns morgen."
  },
  {
    "id": "goethe-verb-bestellen",
    "kind": "verb",
    "german": "bestellen",
    "meaning": "to order",
    "topic": "Everyday actions",
    "example": "Wir möchten bestellen, bitte."
  },
  {
    "id": "goethe-verb-besuchen",
    "kind": "verb",
    "german": "besuchen",
    "meaning": "to visit",
    "topic": "Everyday actions",
    "example": "Darf ich dich besuchen?"
  },
  {
    "id": "goethe-noun-bett",
    "kind": "noun",
    "german": "Bett",
    "meaning": "bed",
    "topic": "Home",
    "example": "Wir brauchen noch ein Kinderbett.",
    "article": "das",
    "plural": "Betten"
  },
  {
    "id": "goethe-verb-bezahlen",
    "kind": "verb",
    "german": "bezahlen",
    "meaning": "to pay",
    "topic": "Shopping & services",
    "example": "Wo muss ich bezahlen?"
  },
  {
    "id": "goethe-noun-bier",
    "kind": "noun",
    "german": "Bier",
    "meaning": "beer",
    "topic": "Everyday communication",
    "example": "Noch ein Bier bitte.",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-noun-bild",
    "kind": "noun",
    "german": "Bild",
    "meaning": "picture",
    "topic": "Everyday communication",
    "example": "Hast du ein Bild von deinem Sohn?",
    "article": "das",
    "plural": "Bilder"
  },
  {
    "id": "goethe-other-billig",
    "kind": "other",
    "german": "billig",
    "meaning": "cheap",
    "topic": "Shopping & services",
    "example": "Die Jacke kostet nur 10 Euro! Die ist aber billig!"
  },
  {
    "id": "goethe-noun-birne",
    "kind": "noun",
    "german": "Birne",
    "meaning": "pear",
    "topic": "Everyday communication",
    "example": "Ein Kilo Birnen, bitte!",
    "article": "die",
    "plural": "Birnen"
  },
  {
    "id": "goethe-verb-bis",
    "kind": "verb",
    "german": "bis",
    "meaning": "to (as far as) / until",
    "topic": "Travel & directions",
    "example": "Ich fahre nur bis Stuttgart."
  },
  {
    "id": "goethe-verb-bisschen",
    "kind": "verb",
    "german": "bisschen",
    "meaning": "(a) little",
    "topic": "Everyday actions",
    "example": "Ich spreche Englisch, Französisch und ein bisschen Deutsch."
  },
  {
    "id": "goethe-other-bitte",
    "kind": "other",
    "german": "bitte",
    "meaning": "please",
    "topic": "Food & drink",
    "example": "Eine Tasse Kaffee, bitte!"
  },
  {
    "id": "goethe-noun-bitte",
    "kind": "noun",
    "german": "Bitte",
    "meaning": "request",
    "topic": "Everyday communication",
    "example": "Ich habe noch eine Bitte.",
    "article": "die",
    "plural": "Bitten"
  },
  {
    "id": "goethe-verb-bitten",
    "kind": "verb",
    "german": "bitten",
    "meaning": "to ask",
    "topic": "Everyday actions",
    "example": "Darf ich Sie um etwas bitten?"
  },
  {
    "id": "goethe-other-bitter",
    "kind": "other",
    "german": "bitter",
    "meaning": "bitter",
    "topic": "Food & drink",
    "example": "Der Kaffee schmeckt bitter."
  },
  {
    "id": "goethe-verb-bleiben",
    "kind": "verb",
    "german": "bleiben",
    "meaning": "to stay",
    "topic": "Home",
    "example": "Ich bleibe heute zu Hause."
  },
  {
    "id": "goethe-noun-bleistift",
    "kind": "noun",
    "german": "Bleistift",
    "meaning": "pencil",
    "topic": "Everyday communication",
    "example": "Hast du einen Bleistift?",
    "article": "der",
    "plural": "Bleistifte"
  },
  {
    "id": "goethe-noun-blick",
    "kind": "noun",
    "german": "Blick",
    "meaning": "view",
    "topic": "Travel & directions",
    "example": "Von diesem Hotel hat man einen guten Blick auf den Rhein.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-noun-blume",
    "kind": "noun",
    "german": "Blume",
    "meaning": "flower",
    "topic": "Everyday communication",
    "example": "Gefallen dir die Blumen?",
    "article": "die",
    "plural": "Blumen"
  },
  {
    "id": "goethe-noun-bogen",
    "kind": "noun",
    "german": "Bogen",
    "meaning": "sheet",
    "topic": "Everyday communication",
    "example": "Schreiben Sie Ihre Lösungen bitte auf den Antwortbogen.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-other-böse",
    "kind": "other",
    "german": "böse",
    "meaning": "angry",
    "topic": "Everyday communication",
    "example": "Sie ist böse auf mich."
  },
  {
    "id": "goethe-verb-brauchen",
    "kind": "verb",
    "german": "brauchen",
    "meaning": "to need",
    "topic": "Time & calendar",
    "example": "Brauchst du die Zeitung noch?"
  },
  {
    "id": "goethe-other-breit",
    "kind": "other",
    "german": "breit",
    "meaning": "wide",
    "topic": "Home",
    "example": "Wie breit ist der Schrank?"
  },
  {
    "id": "goethe-noun-brief",
    "kind": "noun",
    "german": "Brief",
    "meaning": "letter",
    "topic": "Everyday communication",
    "example": "Haben Sie einen Brief für mich?",
    "article": "der",
    "plural": "Briefe"
  },
  {
    "id": "goethe-noun-briefmarke",
    "kind": "noun",
    "german": "Briefmarke",
    "meaning": "(postage) stamp",
    "topic": "Shopping & services",
    "example": "Kaufst du bitte Briefmarken bei der Post.",
    "article": "die",
    "plural": "Briefmarken"
  },
  {
    "id": "goethe-verb-bringen",
    "kind": "verb",
    "german": "bringen",
    "meaning": "to bring / to take",
    "topic": "Food & drink",
    "example": "Bringen Sie mir bitte noch einen Kaffee!"
  },
  {
    "id": "goethe-noun-brot",
    "kind": "noun",
    "german": "Brot",
    "meaning": "bread / bread roll",
    "topic": "Food & drink",
    "example": "Haben Sie auch Weißbrot?",
    "article": "das",
    "plural": "Brote"
  },
  {
    "id": "goethe-noun-brötchen",
    "kind": "noun",
    "german": "Brötchen",
    "meaning": "bread roll",
    "topic": "Food & drink",
    "example": "Möchtest du Brötchen zum Frühstück?",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-noun-bruder",
    "kind": "noun",
    "german": "Bruder",
    "meaning": "brother",
    "topic": "Food & drink",
    "example": "Sein Bruder arbeitet auch hier.",
    "article": "der",
    "plural": "Brüder"
  },
  {
    "id": "goethe-noun-buch",
    "kind": "noun",
    "german": "Buch",
    "meaning": "book",
    "topic": "Everyday communication",
    "example": "Gute Bücher sind oft sehr teuer.",
    "article": "das",
    "plural": "Bücher"
  },
  {
    "id": "goethe-noun-buchstabe",
    "kind": "noun",
    "german": "Buchstabe",
    "meaning": "letter (character)",
    "topic": "Everyday communication",
    "example": "Diesen Buchstaben gibt es in meiner Sprache nicht.",
    "article": "der",
    "plural": "Buchstaben"
  },
  {
    "id": "goethe-verb-buchstabieren",
    "kind": "verb",
    "german": "buchstabieren",
    "meaning": "to spell",
    "topic": "People",
    "example": "Bitte buchstabieren Sie Ihren Namen."
  },
  {
    "id": "goethe-noun-bus",
    "kind": "noun",
    "german": "Bus",
    "meaning": "bus",
    "topic": "Everyday communication",
    "example": "Wann kommt der nächste Bus?",
    "article": "der",
    "plural": "Busse"
  },
  {
    "id": "goethe-noun-butter",
    "kind": "noun",
    "german": "Butter",
    "meaning": "butter",
    "topic": "Everyday communication",
    "example": "Für mich bitte ein Brötchen mit Butter und Käse.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-noun-caf",
    "kind": "noun",
    "german": "Café",
    "meaning": "cafe",
    "topic": "Everyday communication",
    "example": "Sollen wir uns im Café treffen?",
    "article": "das",
    "plural": "Cafés"
  },
  {
    "id": "goethe-noun-cd",
    "kind": "noun",
    "german": "CD",
    "meaning": "CD",
    "topic": "Everyday communication",
    "example": "Bring bitte deine Lieblings-CD mit.",
    "article": "die",
    "plural": "CDs"
  },
  {
    "id": "goethe-noun-chef",
    "kind": "noun",
    "german": "Chef",
    "meaning": "boss",
    "topic": "Everyday communication",
    "example": "Wir haben eine neue Chefin.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-phrase-circa-ca",
    "kind": "phrase",
    "german": "circa/ca.",
    "meaning": "approximately",
    "topic": "Everyday communication",
    "example": "Von Mainz nach Frankfurt sind es circa fünfzig Kilometer."
  },
  {
    "id": "goethe-noun-computer",
    "kind": "noun",
    "german": "Computer",
    "meaning": "computer",
    "topic": "Study & work",
    "example": "Wann bekommst du deinen neuen Computer?",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-other-da",
    "kind": "other",
    "german": "da",
    "meaning": "there / here",
    "topic": "Everyday communication",
    "example": "Da hinten ist er ja."
  },
  {
    "id": "goethe-noun-dame",
    "kind": "noun",
    "german": "Dame",
    "meaning": "lady",
    "topic": "Everyday communication",
    "example": "Damen (an der Toilette)",
    "article": "die",
    "plural": "Damen"
  },
  {
    "id": "goethe-verb-daneben",
    "kind": "verb",
    "german": "daneben",
    "meaning": "next to it",
    "topic": "Shopping & services",
    "example": "Du kennst doch die Post. Daneben ist die Bank."
  },
  {
    "id": "goethe-noun-dank",
    "kind": "noun",
    "german": "Dank",
    "meaning": "thanks",
    "topic": "Everyday communication",
    "example": "Vielen Dank!",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-other-danke",
    "kind": "other",
    "german": "danke",
    "meaning": "thank you",
    "topic": "Everyday communication",
    "example": "Soll ich Ihnen helfen? / Nein, danke!"
  },
  {
    "id": "goethe-verb-danken",
    "kind": "verb",
    "german": "danken",
    "meaning": "to thank",
    "topic": "Everyday actions",
    "example": "Ich danke Ihnen für die Einladung."
  },
  {
    "id": "goethe-other-dann",
    "kind": "other",
    "german": "dann",
    "meaning": "then (afterwards)",
    "topic": "Shopping & services",
    "example": "Ich muss noch schnell zur Post, dann komme ich."
  },
  {
    "id": "goethe-other-das",
    "kind": "other",
    "german": "das",
    "meaning": "that / the",
    "topic": "Everyday communication",
    "example": "Ich nehme das da."
  },
  {
    "id": "goethe-noun-datum",
    "kind": "noun",
    "german": "Datum",
    "meaning": "date",
    "topic": "Study & work",
    "example": "Bitte schreiben Sie noch das Datum auf das Formular.",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-verb-dauern",
    "kind": "verb",
    "german": "dauern",
    "meaning": "to take (duration)",
    "topic": "Leisure & nature",
    "example": "Wie lange dauert der Film?"
  },
  {
    "id": "goethe-pronoun-dein",
    "kind": "pronoun",
    "german": "dein-",
    "meaning": "your / yours",
    "topic": "Grammar helpers",
    "example": "Ist das dein Auto?"
  },
  {
    "id": "goethe-conjunction-denn",
    "kind": "conjunction",
    "german": "denn",
    "meaning": "because",
    "topic": "Body & health",
    "example": "Ich kann nicht kommen, denn ich bin krank."
  },
  {
    "id": "goethe-other-der",
    "kind": "other",
    "german": "der",
    "meaning": "the",
    "topic": "Everyday communication",
    "example": "Hier ist der Brief, den du suchst."
  },
  {
    "id": "goethe-other-bekannte",
    "kind": "other",
    "german": "der/die Bekannte",
    "meaning": "acquaintance",
    "topic": "Everyday communication",
    "example": "Ein Bekannter von mir heißt Klaus."
  },
  {
    "id": "goethe-pronoun-dich",
    "kind": "pronoun",
    "german": "dich",
    "meaning": "you",
    "topic": "Grammar helpers",
    "example": "Die Blumen sind für dich."
  },
  {
    "id": "goethe-other-die",
    "kind": "other",
    "german": "die",
    "meaning": "the",
    "topic": "Travel & directions",
    "example": "Die Fahrkarte bekommst du am Bahnhof."
  },
  {
    "id": "goethe-other-dies",
    "kind": "other",
    "german": "dies-",
    "meaning": "this",
    "topic": "Everyday communication",
    "example": "Ich nehme lieber diesen Kuchen."
  },
  {
    "id": "goethe-other-dir",
    "kind": "other",
    "german": "dir",
    "meaning": "you",
    "topic": "Everyday communication",
    "example": "Gefallen dir die Blumen?"
  },
  {
    "id": "goethe-noun-disco",
    "kind": "noun",
    "german": "Disco",
    "meaning": "disco",
    "topic": "Time & calendar",
    "example": "Heute abend gehen wir in die Disco tanzen.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-noun-doktor",
    "kind": "noun",
    "german": "Doktor",
    "meaning": "doctor",
    "topic": "Body & health",
    "example": "Meine Tochter ist krank. Wir gehen zum Doktor.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-noun-doppelzimmer",
    "kind": "noun",
    "german": "Doppelzimmer",
    "meaning": "double room",
    "topic": "Home",
    "example": "Wollen Sie ein Doppelzimmer oder ein Einzelzimmer?",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-noun-dorf",
    "kind": "noun",
    "german": "Dorf",
    "meaning": "village",
    "topic": "People",
    "example": "Meine Familie lebt in einem Dorf.",
    "article": "das",
    "plural": "Dörfer"
  },
  {
    "id": "goethe-other-dort",
    "kind": "other",
    "german": "dort",
    "meaning": "there",
    "topic": "Home",
    "example": "Dort ist mein Zimmer."
  },
  {
    "id": "goethe-other-dorther",
    "kind": "other",
    "german": "dorther",
    "meaning": "from there",
    "topic": "Everyday communication",
    "example": "Er kommt gerade dorther."
  },
  {
    "id": "goethe-other-dorthin",
    "kind": "other",
    "german": "dorthin",
    "meaning": "there (to that place, in that direction)",
    "topic": "Everyday communication",
    "example": "Deine Tasche kannst du dorthin stellen."
  },
  {
    "id": "goethe-verb-draußen",
    "kind": "verb",
    "german": "draußen",
    "meaning": "outside",
    "topic": "Everyday actions",
    "example": "Wollen wir draußen sitzen?"
  },
  {
    "id": "goethe-verb-drucken",
    "kind": "verb",
    "german": "drucken",
    "meaning": "to print",
    "topic": "Study & work",
    "example": "Bitte drucke das Formular für mich."
  },
  {
    "id": "goethe-verb-drücken",
    "kind": "verb",
    "german": "drücken",
    "meaning": "to press",
    "topic": "Study & work",
    "example": "Drück hier, dann geht der Computer an."
  },
  {
    "id": "goethe-noun-drucker",
    "kind": "noun",
    "german": "Drucker",
    "meaning": "printer",
    "topic": "Everyday communication",
    "example": "Mein Drucker ist kaputt.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-preposition-durch",
    "kind": "preposition",
    "german": "durch",
    "meaning": "through",
    "topic": "Travel & directions",
    "example": "Am besten gehen Sie durch die Breite Straße."
  },
  {
    "id": "goethe-noun-durchsage",
    "kind": "noun",
    "german": "Durchsage",
    "meaning": "announcement",
    "topic": "Everyday communication",
    "example": "Ich habe die Durchsage nicht verstanden.",
    "article": "die",
    "plural": "Durchsagen"
  },
  {
    "id": "goethe-verb-dürfen",
    "kind": "verb",
    "german": "dürfen",
    "meaning": "to be allowed",
    "topic": "Modal verbs",
    "example": "Sie dürfen hier nicht rauchen.",
    "conjugation": { "ich": "darf", "du": "darfst", "er/sie/es": "darf", "wir": "dürfen", "ihr": "dürft", "sie/Sie": "dürfen" }
  },
  {
    "id": "goethe-noun-durst",
    "kind": "noun",
    "german": "Durst",
    "meaning": "thirst",
    "topic": "Food & drink",
    "example": "Hast du etwas zu trinken? Ich habe großen Durst.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-noun-dusche",
    "kind": "noun",
    "german": "Dusche",
    "meaning": "shower",
    "topic": "Home",
    "example": "Unsere Wohnung hat nur eine Dusche.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-noun-e-mail",
    "kind": "noun",
    "german": "E-Mail",
    "meaning": "email",
    "topic": "Everyday communication",
    "example": "Ich habe Ihre E-Mail nicht bekommen.",
    "article": "die",
    "plural": "E-Mails"
  },
  {
    "id": "goethe-noun-ecke",
    "kind": "noun",
    "german": "Ecke",
    "meaning": "corner",
    "topic": "Everyday communication",
    "example": "An der nächsten Ecke links.",
    "article": "die",
    "plural": "Ecken"
  },
  {
    "id": "goethe-noun-ehefrau",
    "kind": "noun",
    "german": "Ehefrau",
    "meaning": "wife",
    "topic": "People",
    "example": "Das ist meine (Ehe-) Frau.",
    "article": "die",
    "plural": "Ehefrauen"
  },
  {
    "id": "goethe-noun-ehemann",
    "kind": "noun",
    "german": "Ehemann",
    "meaning": "husband",
    "topic": "People",
    "example": "Das ist mein (Ehe-) Mann.",
    "article": "der",
    "plural": "Ehemänner"
  },
  {
    "id": "goethe-noun-ei",
    "kind": "noun",
    "german": "Ei",
    "meaning": "egg",
    "topic": "Food & drink",
    "example": "Möchtest du ein Ei zum Frühstück?",
    "article": "das",
    "plural": "Eier"
  },
  {
    "id": "goethe-other-eilig",
    "kind": "other",
    "german": "eilig",
    "meaning": "…",
    "topic": "Everyday communication",
    "example": "Hast du es eilig?"
  },
  {
    "id": "goethe-other-ein",
    "kind": "other",
    "german": "ein-",
    "meaning": "one / a / someone",
    "topic": "Everyday communication",
    "example": "Ich nehme ein Bier. Willst du auch eins?"
  },
  {
    "id": "goethe-other-einfach",
    "kind": "other",
    "german": "einfach",
    "meaning": "simple / a single (ticket)",
    "topic": "Study & work",
    "example": "Die Prüfung ist ganz einfach."
  },
  {
    "id": "goethe-noun-eingang",
    "kind": "noun",
    "german": "Eingang",
    "meaning": "entrance",
    "topic": "Everyday communication",
    "example": "Der Eingang ist um die Ecke.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-verb-einkaufen",
    "kind": "verb",
    "german": "einkaufen",
    "meaning": "to go shopping",
    "topic": "Shopping & services",
    "example": "Ich muss noch für morgen einkaufen."
  },
  {
    "id": "goethe-verb-einladen",
    "kind": "verb",
    "german": "einladen",
    "meaning": "to invite / treat",
    "topic": "Food & drink",
    "example": "Darf ich Sie zu einem Kaffee einladen?"
  },
  {
    "id": "goethe-noun-einladung",
    "kind": "noun",
    "german": "Einladung",
    "meaning": "invitation",
    "topic": "Everyday communication",
    "example": "Danke für die Einladung!",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-other-einmal",
    "kind": "other",
    "german": "einmal",
    "meaning": "once",
    "topic": "Study & work",
    "example": "Sie dürfen diese Prüfung nur einmal machen."
  },
  {
    "id": "goethe-verb-einsteigen",
    "kind": "verb",
    "german": "einsteigen",
    "meaning": "to get on (board)",
    "topic": "Travel & directions",
    "example": "Schnell, steig ein, der Zug fährt gleich."
  },
  {
    "id": "goethe-noun-eintritt",
    "kind": "noun",
    "german": "Eintritt",
    "meaning": "entry",
    "topic": "Shopping & services",
    "example": "Der Preis für den Eintritt ist 5 Euro.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-noun-einzelzimmer",
    "kind": "noun",
    "german": "Einzelzimmer",
    "meaning": "single room",
    "topic": "Home",
    "example": "Haben Sie noch ein Einzelzimmer?",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-noun-eltern-pl",
    "kind": "noun",
    "german": "Eltern (pl.)",
    "meaning": "parents",
    "topic": "People",
    "example": "Meine Eltern leben in Spanien.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-noun-empfänger",
    "kind": "noun",
    "german": "Empfänger",
    "meaning": "recipient",
    "topic": "People",
    "example": "Auf dem Brief steht dein Name, also bist du der Empfänger.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-verb-empfehlen",
    "kind": "verb",
    "german": "empfehlen",
    "meaning": "to recommend",
    "topic": "Everyday actions",
    "example": "Welchen Wein können Sie mir empfehlen?"
  },
  {
    "id": "goethe-noun-ende",
    "kind": "noun",
    "german": "Ende",
    "meaning": "end",
    "topic": "Travel & directions",
    "example": "Sie wohnt am Ende der Straße.",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-verb-enden",
    "kind": "verb",
    "german": "enden",
    "meaning": "to end",
    "topic": "Travel & directions",
    "example": "Die Straße endet hier."
  },
  {
    "id": "goethe-verb-entschuldigen",
    "kind": "verb",
    "german": "entschuldigen",
    "meaning": "to excuse",
    "topic": "Everyday actions",
    "example": "Entschuldigen Sie bitte!"
  },
  {
    "id": "goethe-noun-entschuldigung",
    "kind": "noun",
    "german": "Entschuldigung",
    "meaning": "…",
    "topic": "Everyday communication",
    "example": "Entschuldigung! / Bitte.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-pronoun-er",
    "kind": "pronoun",
    "german": "er",
    "meaning": "he",
    "topic": "Grammar helpers",
    "example": "Er heißt Ali."
  },
  {
    "id": "goethe-noun-ergebnis",
    "kind": "noun",
    "german": "Ergebnis",
    "meaning": "result",
    "topic": "Time & calendar",
    "example": "Das Ergebnis des Tests bekommen Sie in zwei Wochen.",
    "article": "das",
    "plural": "Ergebnisse"
  },
  {
    "id": "goethe-verb-erklären",
    "kind": "verb",
    "german": "erklären",
    "meaning": "to explain",
    "topic": "Everyday actions",
    "example": "Kannst du mir das erklären?"
  },
  {
    "id": "goethe-verb-erlauben",
    "kind": "verb",
    "german": "erlauben",
    "meaning": "allow",
    "topic": "Everyday actions",
    "example": "Rauchen ist hier nicht erlaubt."
  },
  {
    "id": "goethe-noun-erwachsene",
    "kind": "noun",
    "german": "Erwachsene",
    "meaning": "adult",
    "topic": "Leisure & nature",
    "example": "Dieser Film ist nur für Erwachsene.",
    "article": "der",
    "plural": "Erwachsenen"
  },
  {
    "id": "goethe-verb-erzählen",
    "kind": "verb",
    "german": "erzählen",
    "meaning": "to tell",
    "topic": "Everyday actions",
    "example": "Wir müssen euch etwas erzählen!"
  },
  {
    "id": "goethe-pronoun-es",
    "kind": "pronoun",
    "german": "es",
    "meaning": "it",
    "topic": "Grammar helpers",
    "example": "Es regnet."
  },
  {
    "id": "goethe-other-es-gibt",
    "kind": "other",
    "german": "es gibt",
    "meaning": "there is/are",
    "topic": "Everyday communication",
    "example": "Es gibt keine Karten mehr."
  },
  {
    "id": "goethe-verb-essen",
    "kind": "verb",
    "german": "essen",
    "meaning": "to eat",
    "topic": "Food & drink",
    "example": "Was gibt es zu essen?"
  },
  {
    "id": "goethe-noun-essen",
    "kind": "noun",
    "german": "Essen",
    "meaning": "food",
    "topic": "Food & drink",
    "example": "Das Essen ist heute sehr gut.",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-pronoun-euer",
    "kind": "pronoun",
    "german": "euer",
    "meaning": "your [pl.]",
    "topic": "Study & work",
    "example": "Euer Kurs beginnt heute."
  },
  {
    "id": "goethe-verb-fahren",
    "kind": "verb",
    "german": "fahren",
    "meaning": "to travel",
    "topic": "Travel & directions",
    "example": "Ich fahre mit dem Auto zur Arbeit."
  },
  {
    "id": "goethe-noun-fahrer",
    "kind": "noun",
    "german": "Fahrer",
    "meaning": "driver",
    "topic": "Travel & directions",
    "example": "Bitte nicht mit dem Fahrer sprechen!",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-noun-fahrkarte",
    "kind": "noun",
    "german": "Fahrkarte",
    "meaning": "(transport) ticket",
    "topic": "Travel & directions",
    "example": "Hast du schon eine Fahrkarte?",
    "article": "die",
    "plural": "Fahrkarten"
  },
  {
    "id": "goethe-noun-fahrrad",
    "kind": "noun",
    "german": "Fahrrad",
    "meaning": "bicycle",
    "topic": "Travel & directions",
    "example": "Fährst du mit dem Fahrrad oder mit dem Auto?",
    "article": "das",
    "plural": "Fahrräder"
  },
  {
    "id": "goethe-other-falsch",
    "kind": "other",
    "german": "falsch",
    "meaning": "wrong / incorrect",
    "topic": "Everyday communication",
    "example": "Das ist falsch."
  },
  {
    "id": "goethe-noun-familie",
    "kind": "noun",
    "german": "Familie",
    "meaning": "family",
    "topic": "People",
    "example": "Meine Familie lebt in Spanien.",
    "article": "die",
    "plural": "Familien"
  },
  {
    "id": "goethe-noun-familienname",
    "kind": "noun",
    "german": "Familienname",
    "meaning": "surname",
    "topic": "People",
    "example": "Meine Familiennamen sind García González.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-noun-familienstand",
    "kind": "noun",
    "german": "Familienstand",
    "meaning": "family/marital status",
    "topic": "People",
    "example": "Bei „Familienstand“ musst du „ledig“ ankreuzen.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-noun-farbe",
    "kind": "noun",
    "german": "Farbe",
    "meaning": "colour",
    "topic": "Everyday communication",
    "example": "Die Farbe gefällt mir gut.",
    "article": "die",
    "plural": "Farben"
  },
  {
    "id": "goethe-noun-fax",
    "kind": "noun",
    "german": "Fax",
    "meaning": "fax",
    "topic": "Everyday communication",
    "example": "Schicken Sie uns einfach ein Fax!",
    "article": "das",
    "plural": "Faxe"
  },
  {
    "id": "goethe-verb-fehlen",
    "kind": "verb",
    "german": "fehlen",
    "meaning": "to be absent / to be missing",
    "topic": "Time & calendar",
    "example": "Herr Müller ist nicht da, er fehlt schon seit drei Tagen."
  },
  {
    "id": "goethe-noun-fehler",
    "kind": "noun",
    "german": "Fehler",
    "meaning": "mistake",
    "topic": "Everyday communication",
    "example": "Diesen Fehler mache ich immer.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-noun-feierabend",
    "kind": "noun",
    "german": "Feierabend",
    "meaning": "end of work/home time",
    "topic": "Time & calendar",
    "example": "Wir machen jetzt Feierabend.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-verb-feiern",
    "kind": "verb",
    "german": "feiern",
    "meaning": "to celebrate",
    "topic": "Time & calendar",
    "example": "Wir feiern heute meinen Geburtstag."
  },
  {
    "id": "goethe-noun-feiertag",
    "kind": "noun",
    "german": "Feiertag",
    "meaning": "bank holiday",
    "topic": "Shopping & services",
    "example": "Am Montag ist Feiertag.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-verb-fernsehen",
    "kind": "verb",
    "german": "fernsehen",
    "meaning": "to watch TV",
    "topic": "Time & calendar",
    "example": "Wollen wir heute Abend mal fernsehen?"
  },
  {
    "id": "goethe-other-fertig",
    "kind": "other",
    "german": "fertig",
    "meaning": "finished / ready / done / finished / ready / done",
    "topic": "Everyday communication",
    "example": "Bist du fertig?"
  },
  {
    "id": "goethe-noun-feuer",
    "kind": "noun",
    "german": "Feuer",
    "meaning": "fire / lighter",
    "topic": "Everyday communication",
    "example": "Haben Sie Feuer?",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-noun-fieber",
    "kind": "noun",
    "german": "Fieber",
    "meaning": "fever",
    "topic": "Body & health",
    "example": "Mein Mann hat noch immer Fieber.",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-noun-film",
    "kind": "noun",
    "german": "Film",
    "meaning": "film",
    "topic": "Leisure & nature",
    "example": "Ich möchte gern diesen Film sehen.",
    "article": "der",
    "plural": "Filme"
  },
  {
    "id": "goethe-verb-finden",
    "kind": "verb",
    "german": "finden",
    "meaning": "to find",
    "topic": "Everyday actions",
    "example": "Wir müssen den Schlüssel finden."
  },
  {
    "id": "goethe-noun-firma",
    "kind": "noun",
    "german": "Firma",
    "meaning": "company",
    "topic": "Study & work",
    "example": "Er arbeitet jetzt bei einer anderen Firma.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-noun-fisch",
    "kind": "noun",
    "german": "Fisch",
    "meaning": "fish",
    "topic": "Food & drink",
    "example": "Ich esse gern Fisch. Fleisch mag ich nicht.",
    "article": "der",
    "plural": "Fische"
  },
  {
    "id": "goethe-noun-flasche",
    "kind": "noun",
    "german": "Flasche",
    "meaning": "bottle",
    "topic": "Everyday communication",
    "example": "Eine Flasche Bier, bitte.",
    "article": "die",
    "plural": "Flaschen"
  },
  {
    "id": "goethe-noun-fleisch",
    "kind": "noun",
    "german": "Fleisch",
    "meaning": "meat",
    "topic": "Food & drink",
    "example": "Fleisch mag ich nicht.",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-verb-fliegen",
    "kind": "verb",
    "german": "fliegen",
    "meaning": "to fly",
    "topic": "Travel & directions",
    "example": "Ich fliege nicht gern. Deshalb fahre ich mit dem Zug."
  },
  {
    "id": "goethe-noun-flughafen",
    "kind": "noun",
    "german": "Flughafen",
    "meaning": "airport",
    "topic": "Travel & directions",
    "example": "Kannst du mich zum Flughafen bringen?",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-noun-flugzeug",
    "kind": "noun",
    "german": "Flugzeug",
    "meaning": "aeroplane",
    "topic": "Travel & directions",
    "example": "Das Flugzeug aus Berlin kommt heute später an.",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-noun-formular",
    "kind": "noun",
    "german": "Formular",
    "meaning": "form",
    "topic": "Study & work",
    "example": "Sie müssen dieses Formular ausfüllen.",
    "article": "das",
    "plural": "Formulare"
  },
  {
    "id": "goethe-noun-foto",
    "kind": "noun",
    "german": "Foto",
    "meaning": "photograph",
    "topic": "Everyday communication",
    "example": "Darf ich ein Foto machen?",
    "article": "das",
    "plural": "Fotos"
  },
  {
    "id": "goethe-noun-frage",
    "kind": "noun",
    "german": "Frage",
    "meaning": "question",
    "topic": "Everyday communication",
    "example": "Ich habe eine Frage.",
    "article": "die",
    "plural": "Fragen"
  },
  {
    "id": "goethe-verb-fragen",
    "kind": "verb",
    "german": "fragen",
    "meaning": "to ask",
    "topic": "Everyday actions",
    "example": "Er möchte Sie etwas fragen. Wann kommen Sie?"
  },
  {
    "id": "goethe-noun-frau",
    "kind": "noun",
    "german": "Frau",
    "meaning": "Ms / woman",
    "topic": "People",
    "example": "Das ist Frau Becker.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-noun-frauen",
    "kind": "noun",
    "german": "Frauen",
    "meaning": "women",
    "topic": "Study & work",
    "example": "Hier arbeiten mehr Frauen als Männer.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-other-frei",
    "kind": "other",
    "german": "frei",
    "meaning": "free",
    "topic": "Everyday communication",
    "example": "Ist der Platz noch frei?"
  },
  {
    "id": "goethe-noun-freizeit",
    "kind": "noun",
    "german": "Freizeit",
    "meaning": "free time",
    "topic": "Time & calendar",
    "example": "In meiner Freizeit spiele ich oft Fußball.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-other-fremd",
    "kind": "other",
    "german": "fremd",
    "meaning": "foreign",
    "topic": "Everyday communication",
    "example": "Das weiß ich nicht, ich bin fremd hier."
  },
  {
    "id": "goethe-noun-freund",
    "kind": "noun",
    "german": "Freund",
    "meaning": "friend",
    "topic": "People",
    "example": "Das ist ein Freund von mir.",
    "article": "der",
    "plural": "Freunde"
  },
  {
    "id": "goethe-noun-freundin",
    "kind": "noun",
    "german": "Freundin",
    "meaning": "friend / girlfriend",
    "topic": "People",
    "example": "Das ist meine Freundin.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-other-früher",
    "kind": "other",
    "german": "früher",
    "meaning": "earlier / in the past",
    "topic": "Everyday communication",
    "example": "Früher waren wir oft zusammen im Kino."
  },
  {
    "id": "goethe-noun-frühstück",
    "kind": "noun",
    "german": "Frühstück",
    "meaning": "breakfast",
    "topic": "Food & drink",
    "example": "Möchtest du ein Ei zum Frühstück?",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-verb-frühstücken",
    "kind": "verb",
    "german": "frühstücken",
    "meaning": "to have breakfast",
    "topic": "Food & drink",
    "example": "Am Sonntag frühstücke ich gern im Bett."
  },
  {
    "id": "goethe-noun-führung",
    "kind": "noun",
    "german": "Führung",
    "meaning": "tour",
    "topic": "Home",
    "example": "Die Führung durch das Haus beginnt in 3 Minuten.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-preposition-für",
    "kind": "preposition",
    "german": "für",
    "meaning": "for",
    "topic": "Grammar helpers",
    "example": "Das ist für Sie."
  },
  {
    "id": "goethe-noun-fuß",
    "kind": "noun",
    "german": "Fuß",
    "meaning": "foot",
    "topic": "Body & health",
    "example": "Der linke Fuß tut mir weh.",
    "article": "der",
    "plural": "Füße"
  },
  {
    "id": "goethe-noun-fußball",
    "kind": "noun",
    "german": "Fußball",
    "meaning": "football",
    "topic": "Everyday communication",
    "example": "Spielt ihr gerne Fußball?",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-noun-garten",
    "kind": "noun",
    "german": "Garten",
    "meaning": "garden",
    "topic": "Leisure & nature",
    "example": "Wir haben leider keinen Garten.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-noun-gast",
    "kind": "noun",
    "german": "Gast",
    "meaning": "guest",
    "topic": "Time & calendar",
    "example": "Am Wochenende haben wir mehrere Gäste.",
    "article": "der",
    "plural": "Gäste"
  },
  {
    "id": "goethe-verb-geben",
    "kind": "verb",
    "german": "geben",
    "meaning": "to give",
    "topic": "Everyday actions",
    "example": "Kannst du mir bitte deinen Kugelschreiber geben?"
  },
  {
    "id": "goethe-verb-geboren",
    "kind": "verb",
    "german": "geboren",
    "meaning": "born",
    "topic": "People",
    "example": "Ich bin in Zagreb geboren."
  },
  {
    "id": "goethe-noun-geburtsjahr",
    "kind": "noun",
    "german": "Geburtsjahr",
    "meaning": "birth year",
    "topic": "Time & calendar",
    "example": "Das Geburtsjahr Ihres Sohnes, bitte?",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-noun-geburtsort",
    "kind": "noun",
    "german": "Geburtsort",
    "meaning": "birthplace",
    "topic": "Study & work",
    "example": "Bitte schreiben Sie Ihren Geburtsort auf das Formular.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-noun-geburtstag",
    "kind": "noun",
    "german": "Geburtstag",
    "meaning": "birthday",
    "topic": "Time & calendar",
    "example": "Herzlichen Glückwunsch zum Geburtstag!",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-verb-gefallen",
    "kind": "verb",
    "german": "gefallen",
    "meaning": "to like",
    "topic": "Everyday actions",
    "example": "Das gefällt mir."
  },
  {
    "id": "goethe-verb-gegen",
    "kind": "verb",
    "german": "gegen",
    "meaning": "into / against",
    "topic": "Travel & directions",
    "example": "Fahr nicht gegen den Baum!"
  },
  {
    "id": "goethe-verb-gehen",
    "kind": "verb",
    "german": "gehen",
    "meaning": "to work/function / to go / to be okay",
    "topic": "Everyday actions",
    "example": "Ich weiß nicht, wie das geht."
  },
  {
    "id": "goethe-verb-gehören",
    "kind": "verb",
    "german": "gehören",
    "meaning": "to belong",
    "topic": "Everyday actions",
    "example": "Wem gehört das?"
  },
  {
    "id": "goethe-noun-geld",
    "kind": "noun",
    "german": "Geld",
    "meaning": "money",
    "topic": "Shopping & services",
    "example": "Hast du noch Geld?",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-noun-gemüse",
    "kind": "noun",
    "german": "Gemüse",
    "meaning": "vegetables",
    "topic": "Food & drink",
    "example": "Gemüse brauchen wir auch noch.",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-other-geöffnet",
    "kind": "other",
    "german": "geöffnet",
    "meaning": "open",
    "topic": "Shopping & services",
    "example": "Der Laden ist samstags bis 16:00 Uhr geöffnet."
  },
  {
    "id": "goethe-noun-gepäck",
    "kind": "noun",
    "german": "Gepäck",
    "meaning": "luggage",
    "topic": "Everyday communication",
    "example": "Wollen Sie Ihr Gepäck mitnehmen?",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-other-gerade",
    "kind": "other",
    "german": "gerade",
    "meaning": "now",
    "topic": "Everyday communication",
    "example": "Da kommt er ja gerade."
  },
  {
    "id": "goethe-other-geradeaus",
    "kind": "other",
    "german": "geradeaus",
    "meaning": "straight on",
    "topic": "Everyday communication",
    "example": "Gehen Sie immer geradeaus!"
  },
  {
    "id": "goethe-other-gern-e",
    "kind": "other",
    "german": "gern(e)",
    "meaning": "…",
    "topic": "Shopping & services",
    "example": "Ich gehe gerne einkaufen."
  },
  {
    "id": "goethe-noun-geschäft",
    "kind": "noun",
    "german": "Geschäft",
    "meaning": "shop",
    "topic": "Shopping & services",
    "example": "Die Geschäfte schließen um 18.30 Uhr.",
    "article": "das",
    "plural": "Geschäfte"
  },
  {
    "id": "goethe-noun-geschenk",
    "kind": "noun",
    "german": "Geschenk",
    "meaning": "present",
    "topic": "Everyday communication",
    "example": "Danke für das schöne Geschenk.",
    "article": "das",
    "plural": "Geschenke"
  },
  {
    "id": "goethe-verb-geschlossen",
    "kind": "verb",
    "german": "geschlossen",
    "meaning": "closed",
    "topic": "Shopping & services",
    "example": "Die Bank hat am Samstag geschlossen."
  },
  {
    "id": "goethe-noun-geschwister-pl",
    "kind": "noun",
    "german": "Geschwister (pl.)",
    "meaning": "siblings",
    "topic": "Everyday communication",
    "example": "Ich habe leider keine Geschwister.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-noun-gespräch",
    "kind": "noun",
    "german": "Gespräch",
    "meaning": "conversation/talk/call",
    "topic": "People",
    "example": "Das Gespräch mit Frau Kunz ist um 14 Uhr.",
    "article": "das",
    "plural": "Gespräche"
  },
  {
    "id": "goethe-other-gestern",
    "kind": "other",
    "german": "gestern",
    "meaning": "yesterday",
    "topic": "Body & health",
    "example": "Gestern war ich krank."
  },
  {
    "id": "goethe-verb-gestorben",
    "kind": "verb",
    "german": "gestorben",
    "meaning": "died",
    "topic": "People",
    "example": "Meine Frau ist gestern gestorben."
  },
  {
    "id": "goethe-noun-getränk",
    "kind": "noun",
    "german": "Getränk",
    "meaning": "drink",
    "topic": "Everyday communication",
    "example": "Mein Lieblingsgetränk ist Tomatensaft.",
    "article": "das",
    "plural": "Getränke"
  },
  {
    "id": "goethe-noun-gewicht",
    "kind": "noun",
    "german": "Gewicht",
    "meaning": "weight",
    "topic": "Everyday communication",
    "example": "Bei „Gewicht“ schreibst du: 62 Kilo.",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-verb-gewinnen",
    "kind": "verb",
    "german": "gewinnen",
    "meaning": "to win",
    "topic": "Everyday actions",
    "example": "Wer gewinnt das Spiel?"
  },
  {
    "id": "goethe-noun-glas",
    "kind": "noun",
    "german": "Glas",
    "meaning": "glass / glasses",
    "topic": "Everyday communication",
    "example": "Bitte noch ein Glas Wein!",
    "article": "das",
    "plural": "Gläser"
  },
  {
    "id": "goethe-verb-glauben",
    "kind": "verb",
    "german": "glauben",
    "meaning": "to believe / to think",
    "topic": "Everyday actions",
    "example": "Sie können mir glauben, es ist so."
  },
  {
    "id": "goethe-other-gleich",
    "kind": "other",
    "german": "gleich",
    "meaning": "same / now",
    "topic": "Everyday communication",
    "example": "Das ist mir gleich."
  },
  {
    "id": "goethe-noun-gleis",
    "kind": "noun",
    "german": "Gleis",
    "meaning": "platform",
    "topic": "Time & calendar",
    "example": "Der ICE nach Berlin hält heute an Gleis 12.",
    "article": "das",
    "plural": "Gleise"
  },
  {
    "id": "goethe-noun-glück",
    "kind": "noun",
    "german": "Glück",
    "meaning": "luck",
    "topic": "Everyday communication",
    "example": "Viel Glück!",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-other-glücklich",
    "kind": "other",
    "german": "glücklich",
    "meaning": "happily",
    "topic": "People",
    "example": "Meine Kinder sind glücklich verheiratet."
  },
  {
    "id": "goethe-noun-glückwunsch",
    "kind": "noun",
    "german": "Glückwunsch",
    "meaning": "congratulations",
    "topic": "Time & calendar",
    "example": "Herzlichen Glückwunsch zum Geburtstag.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-other-grad-celsius",
    "kind": "other",
    "german": "Grad (Celsius)",
    "meaning": "degrees",
    "topic": "Time & calendar",
    "example": "Heute haben wir dreißig Grad."
  },
  {
    "id": "goethe-verb-gratulieren",
    "kind": "verb",
    "german": "gratulieren",
    "meaning": "to congratulate",
    "topic": "Everyday actions",
    "example": "Ich gratuliere dir!"
  },
  {
    "id": "goethe-verb-grillen",
    "kind": "verb",
    "german": "grillen",
    "meaning": "to (have a) barbecue",
    "topic": "Time & calendar",
    "example": "Heute grillen wir im Garten."
  },
  {
    "id": "goethe-other-groß",
    "kind": "other",
    "german": "groß",
    "meaning": "tall / large",
    "topic": "Everyday communication",
    "example": "Mein Bruder und ich sind gleich groß."
  },
  {
    "id": "goethe-noun-größe",
    "kind": "noun",
    "german": "Größe",
    "meaning": "size",
    "topic": "Everyday communication",
    "example": "Haben Sie das auch in Größe 40?",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-noun-großeltern-pl",
    "kind": "noun",
    "german": "Großeltern (pl.)",
    "meaning": "grandparents",
    "topic": "People",
    "example": "Meine Großeltern leben in Japan.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-noun-großmutter",
    "kind": "noun",
    "german": "Großmutter",
    "meaning": "grandmother",
    "topic": "Everyday communication",
    "example": "Meine Großmutter heißt Eva.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-noun-großvater",
    "kind": "noun",
    "german": "Großvater",
    "meaning": "grandfather",
    "topic": "Everyday communication",
    "example": "Mein Großvater ist schon 80.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-noun-gruppe",
    "kind": "noun",
    "german": "Gruppe",
    "meaning": "group",
    "topic": "Time & calendar",
    "example": "Die erste Gruppe beginnt um 16 Uhr.",
    "article": "die",
    "plural": "Gruppen"
  },
  {
    "id": "goethe-noun-gruß",
    "kind": "noun",
    "german": "Gruß",
    "meaning": "regards",
    "topic": "People",
    "example": "Viele Grüße an Ihre Frau.",
    "article": "der",
    "plural": "Grüße"
  },
  {
    "id": "goethe-other-gültig",
    "kind": "other",
    "german": "gültig",
    "meaning": "valid",
    "topic": "Everyday communication",
    "example": "Der Pass ist nicht mehr gültig."
  },
  {
    "id": "goethe-other-günstig",
    "kind": "other",
    "german": "günstig",
    "meaning": "cheap",
    "topic": "Everyday communication",
    "example": "Dort gibt es günstige Angebote."
  },
  {
    "id": "goethe-other-gut",
    "kind": "other",
    "german": "gut",
    "meaning": "good / …",
    "topic": "Everyday communication",
    "example": "Das finde ich gut."
  },
  {
    "id": "goethe-noun-haar",
    "kind": "noun",
    "german": "Haar",
    "meaning": "hair",
    "topic": "Everyday communication",
    "example": "Sie hat lange Haare.",
    "article": "das",
    "plural": "Haare"
  },
  {
    "id": "goethe-verb-haben",
    "kind": "verb",
    "german": "haben",
    "meaning": "to have",
    "topic": "Everyday actions",
    "example": "Ich habe ein neues Auto."
  },
  {
    "id": "goethe-noun-hähnchen",
    "kind": "noun",
    "german": "Hähnchen",
    "meaning": "chicken",
    "topic": "Everyday communication",
    "example": "Ein Hähnchen mit Pommes bitte!",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-noun-halbpension",
    "kind": "noun",
    "german": "Halbpension",
    "meaning": "half-board (dining)",
    "topic": "Everyday communication",
    "example": "Möchten Sie Vollpension oder Halbpension?",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-noun-halle",
    "kind": "noun",
    "german": "Halle",
    "meaning": "hall",
    "topic": "Everyday communication",
    "example": "Wir treffen uns in Halle B.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-other-hallo",
    "kind": "other",
    "german": "hallo",
    "meaning": "hello",
    "topic": "Everyday communication",
    "example": "Hallo Inge! Wie geht’s?"
  },
  {
    "id": "goethe-verb-halten",
    "kind": "verb",
    "german": "halten",
    "meaning": "to stop",
    "topic": "Travel & directions",
    "example": "Dieser Zug hält nicht in Rüdesheim."
  },
  {
    "id": "goethe-noun-haltestelle",
    "kind": "noun",
    "german": "Haltestelle",
    "meaning": "(public transport) stop",
    "topic": "Leisure & nature",
    "example": "An der nächsten Haltestelle müssen Sie aussteigen.",
    "article": "die",
    "plural": "Haltestelleen"
  },
  {
    "id": "goethe-noun-hand",
    "kind": "noun",
    "german": "Hand",
    "meaning": "hand",
    "topic": "Everyday communication",
    "example": "Er gibt mir die Hand.",
    "article": "die",
    "plural": "Hände"
  },
  {
    "id": "goethe-noun-handy",
    "kind": "noun",
    "german": "Handy",
    "meaning": "mobile telephone",
    "topic": "Study & work",
    "example": "In der Schule bitte die Handys ausmachen!",
    "article": "das",
    "plural": "Handys"
  },
  {
    "id": "goethe-noun-haus",
    "kind": "noun",
    "german": "Haus",
    "meaning": "house / building / home",
    "topic": "Home",
    "example": "In welchem Haus wohnst du?",
    "article": "das",
    "plural": "Häuser"
  },
  {
    "id": "goethe-noun-hausaufgabe",
    "kind": "noun",
    "german": "Hausaufgabe",
    "meaning": "homework",
    "topic": "Study & work",
    "example": "Kannst du mir bei den Hausaufgaben helfen?",
    "article": "die",
    "plural": "Hausaufgaben"
  },
  {
    "id": "goethe-noun-hausfrau",
    "kind": "noun",
    "german": "Hausfrau",
    "meaning": "housewife",
    "topic": "Home",
    "example": "Die Hausfrau wäscht, kocht und kauft ein.",
    "article": "die",
    "plural": "Hausfrauen"
  },
  {
    "id": "goethe-noun-hausmann",
    "kind": "noun",
    "german": "Hausmann",
    "meaning": "househusband",
    "topic": "Home",
    "example": "Der Hausmann wäscht, kocht und kauft ein.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-noun-heimat",
    "kind": "noun",
    "german": "Heimat",
    "meaning": "home",
    "topic": "Everyday communication",
    "example": "Ich komme aus der Schweiz. Das ist meine Heimat.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-verb-heiraten",
    "kind": "verb",
    "german": "heiraten",
    "meaning": "to marry",
    "topic": "Everyday actions",
    "example": "Meine Schwester heiratet einen Japaner."
  },
  {
    "id": "goethe-verb-heißen",
    "kind": "verb",
    "german": "heißen",
    "meaning": "to be called",
    "topic": "Everyday actions",
    "example": "Ich heiße Charlotte Meier."
  },
  {
    "id": "goethe-verb-helfen",
    "kind": "verb",
    "german": "helfen",
    "meaning": "to help",
    "topic": "Everyday actions",
    "example": "Können Sie mir helfen, bitte?"
  },
  {
    "id": "goethe-other-hell",
    "kind": "other",
    "german": "hell",
    "meaning": "light",
    "topic": "Time & calendar",
    "example": "Im Sommer ist es bis 21 Uhr hell."
  },
  {
    "id": "goethe-noun-herd",
    "kind": "noun",
    "german": "Herd",
    "meaning": "stove",
    "topic": "Food & drink",
    "example": "In der neuen Küche fehlt noch der Herd.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-noun-herr",
    "kind": "noun",
    "german": "Herr",
    "meaning": "Mister",
    "topic": "Time & calendar",
    "example": "Guten Tag, Herr Sommer!",
    "article": "der",
    "plural": "Herren"
  },
  {
    "id": "goethe-other-herzlich",
    "kind": "other",
    "german": "herzlich",
    "meaning": "…",
    "topic": "Everyday communication",
    "example": "Herzlichen Glückwunsch!"
  },
  {
    "id": "goethe-other-heute",
    "kind": "other",
    "german": "heute",
    "meaning": "today",
    "topic": "Time & calendar",
    "example": "Heute ist ein schöner Tag."
  },
  {
    "id": "goethe-other-hier",
    "kind": "other",
    "german": "hier",
    "meaning": "here",
    "topic": "Everyday communication",
    "example": "Hier ist 06131-553221, Pamela Linke."
  },
  {
    "id": "goethe-noun-hilfe",
    "kind": "noun",
    "german": "Hilfe",
    "meaning": "help",
    "topic": "Everyday communication",
    "example": "Hilfe! Bitte helfen Sie mir!",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-verb-hinten",
    "kind": "verb",
    "german": "hinten",
    "meaning": "at/in the back",
    "topic": "Everyday actions",
    "example": "Die Tür zum Aussteigen ist hinten."
  },
  {
    "id": "goethe-noun-hobby",
    "kind": "noun",
    "german": "Hobby",
    "meaning": "hobby",
    "topic": "Everyday communication",
    "example": "Meine Hobbys sind Wandern und Schwimmen.",
    "article": "das",
    "plural": "Hobbys"
  },
  {
    "id": "goethe-other-hoch",
    "kind": "other",
    "german": "hoch",
    "meaning": "high",
    "topic": "Everyday communication",
    "example": "Der Mount Everest ist 8.880 Meter hoch."
  },
  {
    "id": "goethe-noun-hochzeit",
    "kind": "noun",
    "german": "Hochzeit",
    "meaning": "marriage",
    "topic": "Time & calendar",
    "example": "Zur dieser Hochzeit kommen mehr als fünfzig Gäste.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-verb-holen",
    "kind": "verb",
    "german": "holen",
    "meaning": "to fetch",
    "topic": "Food & drink",
    "example": "Ich hole zwei Flaschen Wasser aus der Küche."
  },
  {
    "id": "goethe-verb-hören",
    "kind": "verb",
    "german": "hören",
    "meaning": "to listen / to hear",
    "topic": "Everyday actions",
    "example": "Hör mal! Was ist das?"
  },
  {
    "id": "goethe-noun-hotel",
    "kind": "noun",
    "german": "Hotel",
    "meaning": "hotel",
    "topic": "Travel & directions",
    "example": "Im Urlaub sind wir in einem Hotel am Meer.",
    "article": "das",
    "plural": "Hotels"
  },
  {
    "id": "goethe-noun-hund",
    "kind": "noun",
    "german": "Hund",
    "meaning": "dog",
    "topic": "Everyday communication",
    "example": "Der Hund ist noch jung.",
    "article": "der",
    "plural": "Hunde"
  },
  {
    "id": "goethe-noun-hunger",
    "kind": "noun",
    "german": "Hunger",
    "meaning": "hunger",
    "topic": "Food & drink",
    "example": "Ich habe Hunger! Wann ist das Essen fertig?",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-pronoun-ich",
    "kind": "pronoun",
    "german": "ich",
    "meaning": "I",
    "topic": "Grammar helpers",
    "example": "Ich heiße Veronika."
  },
  {
    "id": "goethe-phrase-ihm-ihr",
    "kind": "phrase",
    "german": "ihm/ihr",
    "meaning": "him/her",
    "topic": "Everyday communication",
    "example": "Gib ihm/ihr bitte das Buch."
  },
  {
    "id": "goethe-pronoun-ihn",
    "kind": "pronoun",
    "german": "ihn",
    "meaning": "him",
    "topic": "Grammar helpers",
    "example": "Ruf ihn bitte an."
  },
  {
    "id": "goethe-other-immer",
    "kind": "other",
    "german": "immer",
    "meaning": "always",
    "topic": "People",
    "example": "Frau Bast kommt immer zu spät."
  },
  {
    "id": "goethe-preposition-in",
    "kind": "preposition",
    "german": "in",
    "meaning": "in / to",
    "topic": "Grammar helpers",
    "example": "Ich wohne in Wiesbaden."
  },
  {
    "id": "goethe-noun-information",
    "kind": "noun",
    "german": "Information",
    "meaning": "information point / information",
    "topic": "Everyday communication",
    "example": "Wenn Sie Fragen haben, gehen Sie zur Information.",
    "article": "die",
    "plural": "Informationen"
  },
  {
    "id": "goethe-other-international",
    "kind": "other",
    "german": "international",
    "meaning": "international",
    "topic": "Study & work",
    "example": "Unser Deutschkurs ist international: Silvana kommt aus Italien, Conchi aus Spanien, Yin aus China ..."
  },
  {
    "id": "goethe-noun-internet",
    "kind": "noun",
    "german": "Internet",
    "meaning": "internet",
    "topic": "Everyday communication",
    "example": "Das findest du im Internet.",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-other-ja",
    "kind": "other",
    "german": "ja",
    "meaning": "yes",
    "topic": "Everyday communication",
    "example": "Sind Sie Herr Watanabe? / Ja."
  },
  {
    "id": "goethe-noun-jacke",
    "kind": "noun",
    "german": "Jacke",
    "meaning": "jacket",
    "topic": "Everyday communication",
    "example": "Zieh dir eine Jacke an. Es ist kalt.",
    "article": "die",
    "plural": "Jacken"
  },
  {
    "id": "goethe-other-jed",
    "kind": "other",
    "german": "jed-",
    "meaning": "every",
    "topic": "Travel & directions",
    "example": "Blumen kannst du in jedem Bahnhof kaufen."
  },
  {
    "id": "goethe-other-jetzt",
    "kind": "other",
    "german": "jetzt",
    "meaning": "now",
    "topic": "Everyday communication",
    "example": "Jetzt machen wir eine Pause."
  },
  {
    "id": "goethe-noun-job",
    "kind": "noun",
    "german": "Job",
    "meaning": "job",
    "topic": "Shopping & services",
    "example": "Jenny hat einen neuen Job bei der Post.",
    "article": "der",
    "plural": "Jobs"
  },
  {
    "id": "goethe-noun-jugendliche",
    "kind": "noun",
    "german": "Jugendliche",
    "meaning": "youth/young person",
    "topic": "People",
    "example": "Viele Jugendliche kaufen gern ein.",
    "article": "der",
    "plural": "Jugendlichen"
  },
  {
    "id": "goethe-other-jung",
    "kind": "other",
    "german": "jung",
    "meaning": "young",
    "topic": "Everyday communication",
    "example": "Claudia ist 21. / Was? Noch so jung?"
  },
  {
    "id": "goethe-noun-junge",
    "kind": "noun",
    "german": "Junge",
    "meaning": "boy",
    "topic": "People",
    "example": "Ich habe zwei Kinder. Einen Jungen und ein Mädchen.",
    "article": "der",
    "plural": "Jungen"
  },
  {
    "id": "goethe-noun-kaffee",
    "kind": "noun",
    "german": "Kaffee",
    "meaning": "coffee",
    "topic": "Food & drink",
    "example": "Zum Frühstück trinke ich immer Kaffee.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-other-kaputt",
    "kind": "other",
    "german": "kaputt",
    "meaning": "… / broken",
    "topic": "Everyday communication",
    "example": "Das Glas war teuer. Es geht sehr leicht kaputt."
  },
  {
    "id": "goethe-noun-karte",
    "kind": "noun",
    "german": "Karte",
    "meaning": "card / menu",
    "topic": "Leisure & nature",
    "example": "Ich schreibe meinen Bekannten eine Karte aus dem Urlaub.",
    "article": "die",
    "plural": "Karten"
  },
  {
    "id": "goethe-noun-kartoffel",
    "kind": "noun",
    "german": "Kartoffel",
    "meaning": "potato",
    "topic": "Everyday communication",
    "example": "Für Pommes frites braucht man Kartoffeln.",
    "article": "die",
    "plural": "Kartoffeln"
  },
  {
    "id": "goethe-noun-kasse",
    "kind": "noun",
    "german": "Kasse",
    "meaning": "till",
    "topic": "Shopping & services",
    "example": "Zahlen Sie bitte an der Kasse.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-verb-kaufen",
    "kind": "verb",
    "german": "kaufen",
    "meaning": "to buy",
    "topic": "Shopping & services",
    "example": "Tim kauft sich ein neues Auto."
  },
  {
    "id": "goethe-other-kein",
    "kind": "other",
    "german": "kein",
    "meaning": "no/none",
    "topic": "Everyday communication",
    "example": "Es gibt keine Eintrittskarten mehr."
  },
  {
    "id": "goethe-verb-kennen",
    "kind": "verb",
    "german": "kennen",
    "meaning": "to know",
    "topic": "People",
    "example": "Kennen Sie diese Frau? / Nein, leider nicht."
  },
  {
    "id": "goethe-verb-kennenlernen",
    "kind": "verb",
    "german": "kennenlernen",
    "meaning": "to get to know",
    "topic": "Study & work",
    "example": "Wir sind neu hier. Wir möchten Sie kennenlernen."
  },
  {
    "id": "goethe-noun-kind",
    "kind": "noun",
    "german": "Kind",
    "meaning": "child",
    "topic": "People",
    "example": "Wie viele Kinder haben Sie?",
    "article": "das",
    "plural": "Kinder"
  },
  {
    "id": "goethe-noun-kindergarten",
    "kind": "noun",
    "german": "Kindergarten",
    "meaning": "kindergarten",
    "topic": "People",
    "example": "Die kleine Laura geht schon in den Kindergarten.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-noun-kino",
    "kind": "noun",
    "german": "Kino",
    "meaning": "cinema",
    "topic": "Time & calendar",
    "example": "Wir sehen heute Abend im Kino einen schönen Film.",
    "article": "das",
    "plural": "Kinos"
  },
  {
    "id": "goethe-noun-kiosk",
    "kind": "noun",
    "german": "Kiosk",
    "meaning": "kiosk",
    "topic": "Time & calendar",
    "example": "Am Kiosk bekommen Sie Getränke, Zigaretten und Zeitungen.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-other-klar",
    "kind": "other",
    "german": "klar",
    "meaning": "of course / naturally",
    "topic": "Everyday communication",
    "example": "Kommst du mit? / Klar!"
  },
  {
    "id": "goethe-noun-klasse",
    "kind": "noun",
    "german": "Klasse",
    "meaning": "class",
    "topic": "Everyday communication",
    "example": "In unserer Klasse sind fünfundzwanzig Schüler.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-noun-kleidung",
    "kind": "noun",
    "german": "Kleidung",
    "meaning": "clothes",
    "topic": "Everyday communication",
    "example": "Wo finde ich Kleidung? / Jacken im ersten, Jeans im zweiten Stock.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-other-klein",
    "kind": "other",
    "german": "klein",
    "meaning": "small",
    "topic": "Everyday communication",
    "example": "Eltville ist eine kleine Stadt am Rhein."
  },
  {
    "id": "goethe-verb-kochen",
    "kind": "verb",
    "german": "kochen",
    "meaning": "to cook",
    "topic": "Everyday actions",
    "example": "Herr Georgi kann gut kochen."
  },
  {
    "id": "goethe-noun-koffer",
    "kind": "noun",
    "german": "Koffer",
    "meaning": "suitcase",
    "topic": "Travel & directions",
    "example": "Ist das Ihr Koffer?",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-noun-kollege",
    "kind": "noun",
    "german": "Kollege",
    "meaning": "colleague",
    "topic": "Everyday communication",
    "example": "ßt die neue Kollegin?",
    "article": "der",
    "plural": "Kollegen"
  },
  {
    "id": "goethe-verb-kommen",
    "kind": "verb",
    "german": "kommen",
    "meaning": "to come",
    "topic": "Everyday actions",
    "example": "Woher kommen Sie? / Aus Frankreich."
  },
  {
    "id": "goethe-verb-können",
    "kind": "verb",
    "german": "können",
    "meaning": "to be able to",
    "topic": "Modal verbs",
    "example": "Ich kann Deutsch und Russisch.",
    "conjugation": { "ich": "kann", "du": "kannst", "er/sie/es": "kann", "wir": "können", "ihr": "könnt", "sie/Sie": "können" }
  },
  {
    "id": "goethe-noun-konto",
    "kind": "noun",
    "german": "Konto",
    "meaning": "account",
    "topic": "Shopping & services",
    "example": "Das Geld überweisen wir am ersten März auf Ihr Konto.",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-noun-kopf",
    "kind": "noun",
    "german": "Kopf",
    "meaning": "head",
    "topic": "Body & health",
    "example": "Mein Kopf tut weh!",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-verb-kosten",
    "kind": "verb",
    "german": "kosten",
    "meaning": "to cost",
    "topic": "Shopping & services",
    "example": "Wie viel kostet das? / 10 Euro."
  },
  {
    "id": "goethe-other-krank",
    "kind": "other",
    "german": "krank",
    "meaning": "ill",
    "topic": "Study & work",
    "example": "Ich kann heute nicht zur Arbeit kommen, ich bin krank und liege im Bett."
  },
  {
    "id": "goethe-verb-kriegen",
    "kind": "verb",
    "german": "kriegen",
    "meaning": "to get",
    "topic": "Study & work",
    "example": "Ich kriege 15 Euro in der Stunde für meine Arbeit."
  },
  {
    "id": "goethe-noun-küche",
    "kind": "noun",
    "german": "Küche",
    "meaning": "kitchen",
    "topic": "Food & drink",
    "example": "Der neue Herd kommt in die Küche.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-noun-kuchen",
    "kind": "noun",
    "german": "Kuchen",
    "meaning": "cake",
    "topic": "Everyday communication",
    "example": "Ich nehme ein Stück Kuchen.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-noun-kugelschreiber",
    "kind": "noun",
    "german": "Kugelschreiber",
    "meaning": "ball-point pen",
    "topic": "Everyday communication",
    "example": "Hast du einen Kugelschreiber für mich?",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-noun-kühlschrank",
    "kind": "noun",
    "german": "Kühlschrank",
    "meaning": "fridge",
    "topic": "Home",
    "example": "Haben wir noch Milch? / Ja, im Kühlschrank.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-other-kulturell",
    "kind": "other",
    "german": "kulturell",
    "meaning": "cultural",
    "topic": "Everyday communication",
    "example": "Die Geschichte ist kulturell wichtig."
  },
  {
    "id": "goethe-other-kulturell-interessiert",
    "kind": "other",
    "german": "kulturell interessiert",
    "meaning": "interested in culture",
    "topic": "Everyday communication",
    "example": "Ich bin kulturell interessiert. Ich gehe oft ins Museum."
  },
  {
    "id": "goethe-noun-kunde",
    "kind": "noun",
    "german": "Kunde",
    "meaning": "customer",
    "topic": "Everyday communication",
    "example": "Einen Moment, bitte. Ich habe eine Kundin.",
    "article": "der",
    "plural": "Kunden"
  },
  {
    "id": "goethe-noun-kurs",
    "kind": "noun",
    "german": "Kurs",
    "meaning": "course",
    "topic": "Study & work",
    "example": "Der Deutschkurs geht bis zum Sommer.",
    "article": "der",
    "plural": "Kurse"
  },
  {
    "id": "goethe-other-kurz",
    "kind": "other",
    "german": "kurz",
    "meaning": "short",
    "topic": "Everyday communication",
    "example": "Ricardo hat kurzes Haar."
  },
  {
    "id": "goethe-verb-lachen",
    "kind": "verb",
    "german": "lachen",
    "meaning": "to laugh",
    "topic": "People",
    "example": "Die Kinder lachen viel."
  },
  {
    "id": "goethe-noun-laden",
    "kind": "noun",
    "german": "Laden",
    "meaning": "shop",
    "topic": "Shopping & services",
    "example": "Im Buchladen können Sie Bücher kaufen.",
    "article": "der",
    "plural": "Läden"
  },
  {
    "id": "goethe-noun-land",
    "kind": "noun",
    "german": "Land",
    "meaning": "country",
    "topic": "Everyday communication",
    "example": "Italien ist ein schönes Land.",
    "article": "das",
    "plural": "Länder"
  },
  {
    "id": "goethe-other-lang",
    "kind": "other",
    "german": "lang",
    "meaning": "long",
    "topic": "Everyday communication",
    "example": "Die Jeans ist zu lang."
  },
  {
    "id": "goethe-other-lange",
    "kind": "other",
    "german": "lange",
    "meaning": "long",
    "topic": "Travel & directions",
    "example": "Wie lange fährt der Zug von Hamburg nach Berlin?"
  },
  {
    "id": "goethe-other-langsam",
    "kind": "other",
    "german": "langsam",
    "meaning": "slow",
    "topic": "Everyday communication",
    "example": "Könnten Sie bitte etwas langsamer sprechen?"
  },
  {
    "id": "goethe-verb-laufen",
    "kind": "verb",
    "german": "laufen",
    "meaning": "to walk/run",
    "topic": "Travel & directions",
    "example": "Ich möchte nicht Auto fahren, ich möchte laufen."
  },
  {
    "id": "goethe-other-laut",
    "kind": "other",
    "german": "laut",
    "meaning": "loud",
    "topic": "Everyday communication",
    "example": "Nicht so laut! Das Baby schläft."
  },
  {
    "id": "goethe-verb-leben",
    "kind": "verb",
    "german": "leben",
    "meaning": "to live",
    "topic": "Everyday actions",
    "example": "Sie lebt bei ihrer Schwester."
  },
  {
    "id": "goethe-noun-leben",
    "kind": "noun",
    "german": "Leben",
    "meaning": "life",
    "topic": "Everyday communication",
    "example": "Das Leben in diesem Land ist teuer.",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-noun-lebensmittel-pl",
    "kind": "noun",
    "german": "Lebensmittel (pl.)",
    "meaning": "food",
    "topic": "Everyday communication",
    "example": "Lebensmittel bekommen Sie im Supermarkt.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-other-ledig",
    "kind": "other",
    "german": "ledig",
    "meaning": "single",
    "topic": "Everyday communication",
    "example": "Sind Sie verheiratet? / Nein. Ledig."
  },
  {
    "id": "goethe-verb-legen",
    "kind": "verb",
    "german": "legen",
    "meaning": "to put",
    "topic": "Everyday actions",
    "example": "Legen Sie das Buch auf den Tisch."
  },
  {
    "id": "goethe-noun-lehrer",
    "kind": "noun",
    "german": "Lehrer",
    "meaning": "teacher",
    "topic": "People",
    "example": "Unsere Deutschlehrerin heißt Frau Müller.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-other-leicht",
    "kind": "other",
    "german": "leicht",
    "meaning": "light (weight) / easy",
    "topic": "Travel & directions",
    "example": "Der Koffer ist leicht."
  },
  {
    "id": "goethe-other-leider",
    "kind": "other",
    "german": "leider",
    "meaning": "unfortunately",
    "topic": "Body & health",
    "example": "Leider kann ich nicht kommen. Ich muss zum Arzt."
  },
  {
    "id": "goethe-other-leise",
    "kind": "other",
    "german": "leise",
    "meaning": "quiet",
    "topic": "Everyday communication",
    "example": "Seid leise. Die anderen schlafen schon."
  },
  {
    "id": "goethe-verb-lernen",
    "kind": "verb",
    "german": "lernen",
    "meaning": "to learn",
    "topic": "Study & work",
    "example": "Wie lange lernen Sie schon Deutsch?"
  },
  {
    "id": "goethe-verb-lesen",
    "kind": "verb",
    "german": "lesen",
    "meaning": "to read",
    "topic": "Leisure & nature",
    "example": "Ich lese ein Buch von García Márquez."
  },
  {
    "id": "goethe-other-letzt",
    "kind": "other",
    "german": "letzt-",
    "meaning": "last",
    "topic": "Study & work",
    "example": "Morgen ist der letzte Kurstag."
  },
  {
    "id": "goethe-noun-leute-pl",
    "kind": "noun",
    "german": "Leute (pl.)",
    "meaning": "people",
    "topic": "Everyday communication",
    "example": "In der Disko sind viele Leute.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-noun-licht",
    "kind": "noun",
    "german": "Licht",
    "meaning": "light",
    "topic": "Home",
    "example": "Wo macht man hier das Licht an?",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-other-lieb",
    "kind": "other",
    "german": "lieb-",
    "meaning": "dear",
    "topic": "Everyday communication",
    "example": "Liebe Susanne, lieber Hans,"
  },
  {
    "id": "goethe-verb-lieben",
    "kind": "verb",
    "german": "lieben",
    "meaning": "to love",
    "topic": "Everyday actions",
    "example": "Ich liebe dich!"
  },
  {
    "id": "goethe-verb-lieber",
    "kind": "verb",
    "german": "lieber",
    "meaning": "to prefer",
    "topic": "Travel & directions",
    "example": "Sie fährt lieber mit der Bahn."
  },
  {
    "id": "goethe-other-lieblings",
    "kind": "other",
    "german": "Lieblings-",
    "meaning": "favourite",
    "topic": "Leisure & nature",
    "example": "Mein Lieblingsfilm ist „Schwarze Augen“."
  },
  {
    "id": "goethe-noun-lied",
    "kind": "noun",
    "german": "Lied",
    "meaning": "song",
    "topic": "Everyday communication",
    "example": "Welches ist dein Lieblingslied?",
    "article": "das",
    "plural": "Lieder"
  },
  {
    "id": "goethe-verb-liegen",
    "kind": "verb",
    "german": "liegen",
    "meaning": "to lie / to lie / be located",
    "topic": "Home",
    "example": "Um neun Uhr liegt Judith noch im Bett."
  },
  {
    "id": "goethe-other-links",
    "kind": "other",
    "german": "links",
    "meaning": "left",
    "topic": "Travel & directions",
    "example": "Gehen Sie die nächste Straße links."
  },
  {
    "id": "goethe-noun-lkw",
    "kind": "noun",
    "german": "Lkw",
    "meaning": "HGV",
    "topic": "Everyday communication",
    "example": "Dieser Lastkraftwagen ist sehr groß.",
    "article": "der",
    "plural": "Lkws"
  },
  {
    "id": "goethe-noun-lokal",
    "kind": "noun",
    "german": "Lokal",
    "meaning": "pub",
    "topic": "Travel & directions",
    "example": "In unserer Straße gibt es ein neues Lokal.",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-noun-lösung",
    "kind": "noun",
    "german": "Lösung",
    "meaning": "solution",
    "topic": "Everyday communication",
    "example": "Die Lösung ist ganz einfach.",
    "article": "die",
    "plural": "Lösungen"
  },
  {
    "id": "goethe-other-lustig",
    "kind": "other",
    "german": "lustig",
    "meaning": "funny",
    "topic": "People",
    "example": "Frau Mertens ist lustig. Sie lacht immer."
  },
  {
    "id": "goethe-verb-machen",
    "kind": "verb",
    "german": "machen",
    "meaning": "to do / to make / to come to / …",
    "topic": "Time & calendar",
    "example": "Was machst du heute Abend?"
  },
  {
    "id": "goethe-noun-mädchen",
    "kind": "noun",
    "german": "Mädchen",
    "meaning": "girl",
    "topic": "People",
    "example": "Familie Kurz bekommt ein Baby. / Junge oder Mädchen?",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-pronoun-man",
    "kind": "pronoun",
    "german": "man",
    "meaning": "one / impersonal ‘you’",
    "topic": "People",
    "example": "Hier darf man nicht rauchen."
  },
  {
    "id": "goethe-noun-mann",
    "kind": "noun",
    "german": "Mann",
    "meaning": "man / husband",
    "topic": "Study & work",
    "example": "Mein Mann arbeitet bei der Polizei.",
    "article": "der",
    "plural": "Männer"
  },
  {
    "id": "goethe-other-männlich",
    "kind": "other",
    "german": "männlich",
    "meaning": "male",
    "topic": "Everyday communication",
    "example": "Kreuzen Sie bitte an: „weiblich“ oder „männlich“."
  },
  {
    "id": "goethe-noun-maschine",
    "kind": "noun",
    "german": "Maschine",
    "meaning": "machine",
    "topic": "Everyday communication",
    "example": "Die Waschmaschine ist günstig.",
    "article": "die",
    "plural": "Maschinen"
  },
  {
    "id": "goethe-noun-meer",
    "kind": "noun",
    "german": "Meer",
    "meaning": "sea",
    "topic": "Leisure & nature",
    "example": "Wir machen Urlaub am Meer.",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-other-mehr",
    "kind": "other",
    "german": "mehr",
    "meaning": "more",
    "topic": "Shopping & services",
    "example": "Dieses Auto kostet 1.000 Euro mehr als das andere."
  },
  {
    "id": "goethe-other-mein",
    "kind": "other",
    "german": "mein",
    "meaning": "my",
    "topic": "Body & health",
    "example": "Mein Vater ist Arzt."
  },
  {
    "id": "goethe-other-meist",
    "kind": "other",
    "german": "meist-",
    "meaning": "most",
    "topic": "Everyday communication",
    "example": "Die meisten Norddeutschen sind sehr groß."
  },
  {
    "id": "goethe-noun-mensch",
    "kind": "noun",
    "german": "Mensch",
    "meaning": "people",
    "topic": "Everyday communication",
    "example": "Die Menschen sind hier anders als bei uns.",
    "article": "der",
    "plural": "Menschen"
  },
  {
    "id": "goethe-noun-miete",
    "kind": "noun",
    "german": "Miete",
    "meaning": "rent",
    "topic": "Home",
    "example": "Die Miete für diese Wohnung ist 600 Euro.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-verb-mieten",
    "kind": "verb",
    "german": "mieten",
    "meaning": "to rent",
    "topic": "Home",
    "example": "Ich möchte ein Auto mieten."
  },
  {
    "id": "goethe-noun-milch",
    "kind": "noun",
    "german": "Milch",
    "meaning": "milk",
    "topic": "Home",
    "example": "Die Milch steht im Kühlschrank.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-preposition-mit",
    "kind": "preposition",
    "german": "mit",
    "meaning": "with",
    "topic": "Food & drink",
    "example": "Trinken Sie den Kaffee mit Milch?"
  },
  {
    "id": "goethe-verb-mitbringen",
    "kind": "verb",
    "german": "mitbringen",
    "meaning": "to bring with one / to get (sth. for sb.)",
    "topic": "Shopping & services",
    "example": "Ich gehe einkaufen. Soll ich dir was mitbringen?"
  },
  {
    "id": "goethe-verb-mitkommen",
    "kind": "verb",
    "german": "mitkommen",
    "meaning": "to come with",
    "topic": "Everyday actions",
    "example": "Ich gehe ins Kino. Kommst du mit?"
  },
  {
    "id": "goethe-verb-mitmachen",
    "kind": "verb",
    "german": "mitmachen",
    "meaning": "to join in",
    "topic": "Everyday actions",
    "example": "Warum macht ihr nicht mit?"
  },
  {
    "id": "goethe-verb-mitnehmen",
    "kind": "verb",
    "german": "mitnehmen",
    "meaning": "to take with",
    "topic": "Everyday actions",
    "example": "Nehmen wir meine Schwester ins Kino mit?"
  },
  {
    "id": "goethe-noun-mitte",
    "kind": "noun",
    "german": "Mitte",
    "meaning": "middle",
    "topic": "Home",
    "example": "Der Lehrer steht in der Mitte des Klassenzimmers.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-noun-möbel-pl",
    "kind": "noun",
    "german": "Möbel (pl.)",
    "meaning": "furniture",
    "topic": "Home",
    "example": "Sind die Möbel neu?",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-verb-möchten",
    "kind": "verb",
    "german": "möchten",
    "meaning": "would like to",
    "topic": "Modal verbs",
    "example": "Was möchten Sie trinken?",
    "conjugation": { "ich": "möchte", "du": "möchtest", "er/sie/es": "möchte", "wir": "möchten", "ihr": "möchtet", "sie/Sie": "möchten" }
  },
  {
    "id": "goethe-verb-mögen",
    "kind": "verb",
    "german": "mögen",
    "meaning": "to like",
    "topic": "Modal verbs",
    "example": "Magst du Kaffee oder Tee?",
    "conjugation": { "ich": "mag", "du": "magst", "er/sie/es": "mag", "wir": "mögen", "ihr": "mögt", "sie/Sie": "mögen" }
  },
  {
    "id": "goethe-other-möglich",
    "kind": "other",
    "german": "möglich",
    "meaning": "possible",
    "topic": "Travel & directions",
    "example": "Mit dieser Fahrkarte ist die Fahrt ab 9 Uhr möglich."
  },
  {
    "id": "goethe-noun-moment",
    "kind": "noun",
    "german": "Moment",
    "meaning": "moment",
    "topic": "Everyday communication",
    "example": "Moment mal bitte!",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-verb-morgen",
    "kind": "verb",
    "german": "morgen",
    "meaning": "tomorrow",
    "topic": "Study & work",
    "example": "Morgen beginnt die Schule um 10 Uhr."
  },
  {
    "id": "goethe-other-müde",
    "kind": "other",
    "german": "müde",
    "meaning": "tired",
    "topic": "Everyday communication",
    "example": "Ich bin müde. Ich gehe schlafen."
  },
  {
    "id": "goethe-noun-mund",
    "kind": "noun",
    "german": "Mund",
    "meaning": "mouth",
    "topic": "Everyday communication",
    "example": "Öffnen Sie den Mund.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-verb-müssen",
    "kind": "verb",
    "german": "müssen",
    "meaning": "to have to",
    "topic": "Modal verbs",
    "example": "Ich muss jeden Tag von 8 Uhr bis 18 Uhr arbeiten.",
    "conjugation": { "ich": "muss", "du": "musst", "er/sie/es": "muss", "wir": "müssen", "ihr": "müsst", "sie/Sie": "müssen" }
  },
  {
    "id": "goethe-noun-mutter",
    "kind": "noun",
    "german": "Mutter",
    "meaning": "mother",
    "topic": "People",
    "example": "Frau Berghäuser ist die Mutter von Michaela.",
    "article": "die",
    "plural": "Mütter"
  },
  {
    "id": "goethe-verb-nach",
    "kind": "verb",
    "german": "nach",
    "meaning": "to (somewhere) / after / past (time)",
    "topic": "Home",
    "example": "Ich gehe jetzt nach Hause."
  },
  {
    "id": "goethe-other-nächst",
    "kind": "other",
    "german": "nächst-",
    "meaning": "next",
    "topic": "Time & calendar",
    "example": "Sehen wir uns nächste Woche?"
  },
  {
    "id": "goethe-noun-name",
    "kind": "noun",
    "german": "Name",
    "meaning": "name",
    "topic": "People",
    "example": "Mein Name ist Thomas Schmidt.",
    "article": "der",
    "plural": "Namen"
  },
  {
    "id": "goethe-verb-nehmen",
    "kind": "verb",
    "german": "nehmen",
    "meaning": "to have (food/drink) / to take",
    "topic": "Time & calendar",
    "example": "Heute gibt es Hähnchen. Das nehme ich."
  },
  {
    "id": "goethe-other-nein",
    "kind": "other",
    "german": "nein",
    "meaning": "no",
    "topic": "Time & calendar",
    "example": "Fährst du auch nach München? / Nein, ich habe keine Zeit."
  },
  {
    "id": "goethe-other-neu",
    "kind": "other",
    "german": "neu",
    "meaning": "new",
    "topic": "Everyday communication",
    "example": "Ich bin der neue Kollege."
  },
  {
    "id": "goethe-other-nicht",
    "kind": "other",
    "german": "nicht",
    "meaning": "not / no",
    "topic": "Everyday communication",
    "example": "Das stimmt nicht."
  },
  {
    "id": "goethe-other-nichts",
    "kind": "other",
    "german": "nichts",
    "meaning": "… / nothing",
    "topic": "Everyday communication",
    "example": "Das macht nichts."
  },
  {
    "id": "goethe-other-nie",
    "kind": "other",
    "german": "nie",
    "meaning": "never",
    "topic": "Everyday communication",
    "example": "Er kommt nie pünktlich."
  },
  {
    "id": "goethe-other-noch",
    "kind": "other",
    "german": "noch",
    "meaning": "still / another",
    "topic": "Everyday communication",
    "example": "Vielleicht kommt er noch."
  },
  {
    "id": "goethe-other-noch-einmal",
    "kind": "other",
    "german": "noch einmal",
    "meaning": "again",
    "topic": "Study & work",
    "example": "Diese Prüfung mache ich nicht noch einmal."
  },
  {
    "id": "goethe-other-normal",
    "kind": "other",
    "german": "normal",
    "meaning": "normal",
    "topic": "Everyday communication",
    "example": "75 kg. Sein Gewicht ist normal."
  },
  {
    "id": "goethe-noun-nummer",
    "kind": "noun",
    "german": "Nummer",
    "meaning": "number",
    "topic": "Home",
    "example": "Welche Hausnummer haben Sie?",
    "article": "die",
    "plural": "Nummern"
  },
  {
    "id": "goethe-other-nur",
    "kind": "other",
    "german": "nur",
    "meaning": "only",
    "topic": "Everyday communication",
    "example": "Ich möchte nur ein Glas Wasser."
  },
  {
    "id": "goethe-verb-oben",
    "kind": "verb",
    "german": "oben",
    "meaning": "upstairs",
    "topic": "Everyday actions",
    "example": "Ich wohne oben."
  },
  {
    "id": "goethe-noun-obst",
    "kind": "noun",
    "german": "Obst",
    "meaning": "fruit",
    "topic": "Everyday communication",
    "example": "Im Sommer ist das Obst billig.",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-conjunction-oder",
    "kind": "conjunction",
    "german": "oder",
    "meaning": "or",
    "topic": "Time & calendar",
    "example": "Wann können Sie kommen – heute oder morgen?"
  },
  {
    "id": "goethe-verb-öffnen",
    "kind": "verb",
    "german": "öffnen",
    "meaning": "to open",
    "topic": "Everyday actions",
    "example": "Ich öffne die Tür."
  },
  {
    "id": "goethe-other-oft",
    "kind": "other",
    "german": "oft",
    "meaning": "often",
    "topic": "Everyday communication",
    "example": "Petra treffe ich oft."
  },
  {
    "id": "goethe-preposition-ohne",
    "kind": "preposition",
    "german": "ohne",
    "meaning": "without",
    "topic": "Shopping & services",
    "example": "Ohne Geld kann er nichts kaufen."
  },
  {
    "id": "goethe-noun-öl",
    "kind": "noun",
    "german": "Öl",
    "meaning": "oil",
    "topic": "Everyday communication",
    "example": "Den Salat machen wir ohne Öl.",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-noun-oma",
    "kind": "noun",
    "german": "Oma",
    "meaning": "grandmother",
    "topic": "Everyday communication",
    "example": "Meine Oma ist schon tot.",
    "article": "die",
    "plural": "Omas"
  },
  {
    "id": "goethe-noun-opa",
    "kind": "noun",
    "german": "Opa",
    "meaning": "grandfather",
    "topic": "Everyday communication",
    "example": "Mein Opa heißt Hans.",
    "article": "der",
    "plural": "Opas"
  },
  {
    "id": "goethe-noun-ordnung",
    "kind": "noun",
    "german": "Ordnung",
    "meaning": "…",
    "topic": "Everyday communication",
    "example": "Das ist in Ordnung.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-noun-ort",
    "kind": "noun",
    "german": "Ort",
    "meaning": "location / place",
    "topic": "Everyday communication",
    "example": "Der Ort liegt am Meer.",
    "article": "der",
    "plural": "Orte"
  },
  {
    "id": "goethe-noun-papier",
    "kind": "noun",
    "german": "Papier",
    "meaning": "paper",
    "topic": "Everyday communication",
    "example": "Hier sind Papier und Bleistift.",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-noun-papiere-pl",
    "kind": "noun",
    "german": "Papiere (pl.)",
    "meaning": "papers",
    "topic": "Everyday communication",
    "example": "Haben Sie Ihre Papiere dabei?",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-noun-partner",
    "kind": "noun",
    "german": "Partner",
    "meaning": "(male) partner",
    "topic": "Everyday communication",
    "example": "Er is mein Partner.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-noun-partnerin",
    "kind": "noun",
    "german": "Partnerin",
    "meaning": "(female) partner",
    "topic": "Everyday communication",
    "example": "Sie ist meine Partnerin.",
    "article": "die",
    "plural": "Partnerinnen"
  },
  {
    "id": "goethe-noun-party",
    "kind": "noun",
    "german": "Party",
    "meaning": "party",
    "topic": "Time & calendar",
    "example": "Heute Abend machen wir eine Party.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-noun-pass",
    "kind": "noun",
    "german": "Pass",
    "meaning": "passport",
    "topic": "Travel & directions",
    "example": "Im Hotel brauchst du deinen Pass.",
    "article": "der",
    "plural": "Pässe"
  },
  {
    "id": "goethe-noun-pause",
    "kind": "noun",
    "german": "Pause",
    "meaning": "break",
    "topic": "Time & calendar",
    "example": "Von 12:00 bis 12:30 Uhr haben wir Mittagspause.",
    "article": "die",
    "plural": "Pausen"
  },
  {
    "id": "goethe-noun-plan",
    "kind": "noun",
    "german": "Plan",
    "meaning": "map / plan",
    "topic": "Everyday communication",
    "example": "Ich kaufe mir einen Stadtplan.",
    "article": "der",
    "plural": "Pläne"
  },
  {
    "id": "goethe-noun-platz",
    "kind": "noun",
    "german": "Platz",
    "meaning": "seat / square",
    "topic": "Everyday communication",
    "example": "Tut mir leid, der Platz ist besetzt.",
    "article": "der",
    "plural": "Plätze"
  },
  {
    "id": "goethe-noun-polizei",
    "kind": "noun",
    "german": "Polizei",
    "meaning": "police",
    "topic": "Everyday communication",
    "example": "Holen Sie die Polizei!",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-noun-pommes-frites-pl",
    "kind": "noun",
    "german": "Pommes frites (pl.)",
    "meaning": "chips",
    "topic": "Food & drink",
    "example": "Die Kinder essen Hähnchen mit Pommes frites.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-noun-post",
    "kind": "noun",
    "german": "Post",
    "meaning": "post office / post / mail",
    "topic": "Shopping & services",
    "example": "Wo ist die Post, bitte?",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-noun-postleitzahl",
    "kind": "noun",
    "german": "Postleitzahl",
    "meaning": "postcode",
    "topic": "Shopping & services",
    "example": "Wie ist Ihre Postleitzahl?",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-noun-praktikum",
    "kind": "noun",
    "german": "Praktikum",
    "meaning": "internship",
    "topic": "Everyday communication",
    "example": "Ich mache ein Praktikum bei Siemens.",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-noun-praxis",
    "kind": "noun",
    "german": "Praxis",
    "meaning": "practice",
    "topic": "Time & calendar",
    "example": "Die Praxis ist ab acht Uhr geöffnet.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-noun-preis",
    "kind": "noun",
    "german": "Preis",
    "meaning": "price",
    "topic": "Travel & directions",
    "example": "Die Preise sind hoch.",
    "article": "der",
    "plural": "Preise"
  },
  {
    "id": "goethe-noun-problem",
    "kind": "noun",
    "german": "Problem",
    "meaning": "problem",
    "topic": "Everyday communication",
    "example": "Mein Problem ist die Sprache.",
    "article": "das",
    "plural": "Probleme"
  },
  {
    "id": "goethe-noun-prospekt",
    "kind": "noun",
    "german": "Prospekt",
    "meaning": "brochure",
    "topic": "Travel & directions",
    "example": "Bitte schicken Sie mir einen Prospekt von Ihrem Hotel.",
    "article": "der",
    "plural": "Prospekte"
  },
  {
    "id": "goethe-noun-prüfung",
    "kind": "noun",
    "german": "Prüfung",
    "meaning": "examination",
    "topic": "Study & work",
    "example": "Die Prüfung ist am Montag um 8:00 Uhr.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-other-pünktlich",
    "kind": "other",
    "german": "pünktlich",
    "meaning": "sharp / punctual",
    "topic": "Time & calendar",
    "example": "Der Bus fährt pünktlich um acht Uhr."
  },
  {
    "id": "goethe-verb-rad-fahren",
    "kind": "verb",
    "german": "Rad fahren",
    "meaning": "to cycle",
    "topic": "Travel & directions",
    "example": "Das Kind kann schon Rad fahren."
  },
  {
    "id": "goethe-verb-rauchen",
    "kind": "verb",
    "german": "rauchen",
    "meaning": "to smoke",
    "topic": "Everyday actions",
    "example": "Ich rauche nicht."
  },
  {
    "id": "goethe-noun-raum",
    "kind": "noun",
    "german": "Raum",
    "meaning": "room",
    "topic": "Everyday communication",
    "example": "Der Unterricht ist in Raum 332.",
    "article": "der",
    "plural": "Räume"
  },
  {
    "id": "goethe-noun-rechnung",
    "kind": "noun",
    "german": "Rechnung",
    "meaning": "bill",
    "topic": "Everyday communication",
    "example": "Die Rechnung, bitte.",
    "article": "die",
    "plural": "Rechnungen"
  },
  {
    "id": "goethe-other-rechts",
    "kind": "other",
    "german": "rechts",
    "meaning": "right",
    "topic": "Travel & directions",
    "example": "Die Schillerstraße ist hier rechts."
  },
  {
    "id": "goethe-noun-regen",
    "kind": "noun",
    "german": "Regen",
    "meaning": "rain",
    "topic": "Everyday communication",
    "example": "Bei diesem Regen gehe ich nicht raus.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-verb-regnen",
    "kind": "verb",
    "german": "regnen",
    "meaning": "to rain",
    "topic": "Time & calendar",
    "example": "Heute regnet es."
  },
  {
    "id": "goethe-noun-reis",
    "kind": "noun",
    "german": "Reis",
    "meaning": "rice",
    "topic": "Everyday communication",
    "example": "Ich esse gern Reis.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-noun-reise",
    "kind": "noun",
    "german": "Reise",
    "meaning": "journey / trip",
    "topic": "Travel & directions",
    "example": "Wir machen eine Reise nach Österreich.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-noun-reisebüro",
    "kind": "noun",
    "german": "Reisebüro",
    "meaning": "travel agency",
    "topic": "Travel & directions",
    "example": "Mein Mann arbeitet im Reisebüro.",
    "article": "das",
    "plural": "Reisebüros"
  },
  {
    "id": "goethe-noun-reiseführer",
    "kind": "noun",
    "german": "Reiseführer",
    "meaning": "travel guide / tour guide",
    "topic": "Travel & directions",
    "example": "Ich kaufe mir einen Reiseführer von Berlin.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-verb-reisen",
    "kind": "verb",
    "german": "reisen",
    "meaning": "to travel",
    "topic": "Travel & directions",
    "example": "Ich reise gern."
  },
  {
    "id": "goethe-noun-reparatur",
    "kind": "noun",
    "german": "Reparatur",
    "meaning": "repair",
    "topic": "Everyday communication",
    "example": "Die Reparatur ist sehr teuer.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-verb-reparieren",
    "kind": "verb",
    "german": "reparieren",
    "meaning": "to repair",
    "topic": "Travel & directions",
    "example": "Er hat das Fahrrad repariert."
  },
  {
    "id": "goethe-noun-restaurant",
    "kind": "noun",
    "german": "Restaurant",
    "meaning": "restaurant",
    "topic": "Food & drink",
    "example": "Wir essen heute in einem Restaurant.",
    "article": "das",
    "plural": "Restaurants"
  },
  {
    "id": "goethe-noun-rezeption",
    "kind": "noun",
    "german": "Rezeption",
    "meaning": "reception",
    "topic": "Travel & directions",
    "example": "Fragen Sie bitte im Hotel an der Rezeption.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-other-richtig",
    "kind": "other",
    "german": "richtig",
    "meaning": "correct / right / correct",
    "topic": "Everyday communication",
    "example": "Habe ich das richtig verstanden?"
  },
  {
    "id": "goethe-verb-riechen",
    "kind": "verb",
    "german": "riechen",
    "meaning": "to smell",
    "topic": "Everyday actions",
    "example": "Dieser Wein riecht gut."
  },
  {
    "id": "goethe-other-ruhig",
    "kind": "other",
    "german": "ruhig",
    "meaning": "quiet",
    "topic": "Home",
    "example": "Ich möchte ein ruhiges Zimmer."
  },
  {
    "id": "goethe-noun-s-bahn",
    "kind": "noun",
    "german": "S-Bahn",
    "meaning": "commuter train",
    "topic": "Travel & directions",
    "example": "Ich nehme lieber die S-Bahn.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-noun-saft",
    "kind": "noun",
    "german": "Saft",
    "meaning": "juice",
    "topic": "Food & drink",
    "example": "Möchtest du einen Apfelsaft?",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-verb-sagen",
    "kind": "verb",
    "german": "sagen",
    "meaning": "to say / tell",
    "topic": "Everyday actions",
    "example": "Sag mal, wie geht es dir denn?"
  },
  {
    "id": "goethe-noun-salat",
    "kind": "noun",
    "german": "Salat",
    "meaning": "salad",
    "topic": "Everyday communication",
    "example": "Wie schmeckt dir der Salat?",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-noun-salz",
    "kind": "noun",
    "german": "Salz",
    "meaning": "salt",
    "topic": "Everyday communication",
    "example": "Entschuldigung, kann ich bitte das Salz haben?",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-noun-satz",
    "kind": "noun",
    "german": "Satz",
    "meaning": "sentence",
    "topic": "Everyday communication",
    "example": "Dieser Satz ist sehr einfach.",
    "article": "der",
    "plural": "Sätze"
  },
  {
    "id": "goethe-noun-schalter",
    "kind": "noun",
    "german": "Schalter",
    "meaning": "counter",
    "topic": "Everyday communication",
    "example": "Gehen Sie bitte zum Schalter drei!",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-verb-scheinen",
    "kind": "verb",
    "german": "scheinen",
    "meaning": "to shine",
    "topic": "Everyday actions",
    "example": "Die Sonne scheint."
  },
  {
    "id": "goethe-verb-schicken",
    "kind": "verb",
    "german": "schicken",
    "meaning": "to send",
    "topic": "Everyday actions",
    "example": "Bitte schicken Sie mir eine E-Mail."
  },
  {
    "id": "goethe-noun-schild",
    "kind": "noun",
    "german": "Schild",
    "meaning": "sign",
    "topic": "Everyday communication",
    "example": "Haben Sie nicht das Schild gesehen?",
    "article": "das",
    "plural": "Schilder"
  },
  {
    "id": "goethe-noun-schinken",
    "kind": "noun",
    "german": "Schinken",
    "meaning": "ham",
    "topic": "Food & drink",
    "example": "Ich möchte gern ein Schinkenbrot.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-verb-schlafen",
    "kind": "verb",
    "german": "schlafen",
    "meaning": "to sleep",
    "topic": "Everyday actions",
    "example": "Ich schlafe meistens acht Stunden."
  },
  {
    "id": "goethe-other-schlecht",
    "kind": "other",
    "german": "schlecht",
    "meaning": "sick / bad",
    "topic": "Everyday communication",
    "example": "Mir ist schlecht!"
  },
  {
    "id": "goethe-verb-schließen",
    "kind": "verb",
    "german": "schließen",
    "meaning": "to close",
    "topic": "Everyday actions",
    "example": "Bitte, schließen Sie die Tür."
  },
  {
    "id": "goethe-noun-schluss",
    "kind": "noun",
    "german": "Schluss",
    "meaning": "… / end",
    "topic": "Everyday communication",
    "example": "Ich muss jetzt Schluss machen.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-noun-schlüssel",
    "kind": "noun",
    "german": "Schlüssel",
    "meaning": "key",
    "topic": "Home",
    "example": "Ich gebe Ihnen noch den Zimmerschlüssel.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-verb-schmecken",
    "kind": "verb",
    "german": "schmecken",
    "meaning": "to taste",
    "topic": "Everyday actions",
    "example": "Schmeckt das gut?"
  },
  {
    "id": "goethe-other-schnell",
    "kind": "other",
    "german": "schnell",
    "meaning": "quick / fast",
    "topic": "Everyday communication",
    "example": "Er fährt schnell."
  },
  {
    "id": "goethe-other-schon",
    "kind": "other",
    "german": "schon",
    "meaning": "already",
    "topic": "Food & drink",
    "example": "Ist das Essen schon fertig?"
  },
  {
    "id": "goethe-other-schön",
    "kind": "other",
    "german": "schön",
    "meaning": "lovely / beautiful",
    "topic": "Leisure & nature",
    "example": "Schönen Urlaub!"
  },
  {
    "id": "goethe-noun-schrank",
    "kind": "noun",
    "german": "Schrank",
    "meaning": "cupboard",
    "topic": "Home",
    "example": "Die Gläser stehen im Schrank.",
    "article": "der",
    "plural": "Schränke"
  },
  {
    "id": "goethe-verb-schreiben",
    "kind": "verb",
    "german": "schreiben",
    "meaning": "to write",
    "topic": "Time & calendar",
    "example": "Er schreibt jeden Tag fünfzig E-Mails."
  },
  {
    "id": "goethe-noun-schuh",
    "kind": "noun",
    "german": "Schuh",
    "meaning": "shoe",
    "topic": "Everyday communication",
    "example": "Zieh die Schuhe aus!",
    "article": "der",
    "plural": "Schuhe"
  },
  {
    "id": "goethe-noun-schule",
    "kind": "noun",
    "german": "Schule",
    "meaning": "school",
    "topic": "Study & work",
    "example": "Meine Tochter geht schon in die Schule.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-noun-schüler",
    "kind": "noun",
    "german": "Schüler",
    "meaning": "pupil",
    "topic": "Study & work",
    "example": "In meinem Kurs sind acht Schülerinnen und fünf Schüler.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-other-schwer",
    "kind": "other",
    "german": "schwer",
    "meaning": "heavy / difficult",
    "topic": "Everyday communication",
    "example": "Ist Ihr Gepäck sehr schwer?"
  },
  {
    "id": "goethe-noun-schwester",
    "kind": "noun",
    "german": "Schwester",
    "meaning": "sister",
    "topic": "Time & calendar",
    "example": "Meine Schwester kommt am Dienstag.",
    "article": "die",
    "plural": "Schwestern"
  },
  {
    "id": "goethe-noun-schwimmbad",
    "kind": "noun",
    "german": "Schwimmbad",
    "meaning": "swimming pool",
    "topic": "Everyday communication",
    "example": "Kommst du mit ins Schwimmbad?",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-verb-schwimmen",
    "kind": "verb",
    "german": "schwimmen",
    "meaning": "to swim",
    "topic": "Time & calendar",
    "example": "Ich schwimme jeden Tag einen Kilometer."
  },
  {
    "id": "goethe-noun-see",
    "kind": "noun",
    "german": "See",
    "meaning": "lake",
    "topic": "Travel & directions",
    "example": "Komm, wir fahren zum Starnberger See.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-verb-sehen",
    "kind": "verb",
    "german": "sehen",
    "meaning": "to see",
    "topic": "Everyday actions",
    "example": "Ich kann dich nicht sehen."
  },
  {
    "id": "goethe-noun-sehenswürdigkeit",
    "kind": "noun",
    "german": "Sehenswürdigkeit",
    "meaning": "sights/attractions",
    "topic": "Everyday communication",
    "example": "Welche Sehenswürdigkeiten gibt es in Frankfurt?",
    "article": "die",
    "plural": "Sehenswürdigkeiten"
  },
  {
    "id": "goethe-other-sehr",
    "kind": "other",
    "german": "sehr",
    "meaning": "very",
    "topic": "Everyday communication",
    "example": "Danke sehr!"
  },
  {
    "id": "goethe-other-sein",
    "kind": "other",
    "german": "sein",
    "meaning": "his / to be",
    "topic": "Home",
    "example": "Herr Müller ist in seinem Zimmer."
  },
  {
    "id": "goethe-other-seit",
    "kind": "other",
    "german": "seit",
    "meaning": "for (an amount of time)",
    "topic": "Time & calendar",
    "example": "Ich wohne seit drei Jahren in Köln."
  },
  {
    "id": "goethe-other-selbstständig",
    "kind": "other",
    "german": "selbstständig",
    "meaning": "independent",
    "topic": "Everyday communication",
    "example": "Er ist selbstständig."
  },
  {
    "id": "goethe-other-sich",
    "kind": "other",
    "german": "sich",
    "meaning": "yourself",
    "topic": "Everyday communication",
    "example": "Sie müssen sich erst anmelden."
  },
  {
    "id": "goethe-verb-sich-ausziehen",
    "kind": "verb",
    "german": "sich ausziehen",
    "meaning": "to get undressed",
    "topic": "Everyday actions",
    "example": "Ich ziehe mich aus."
  },
  {
    "id": "goethe-verb-sich-kümmern",
    "kind": "verb",
    "german": "sich kümmern",
    "meaning": "to look after",
    "topic": "People",
    "example": "Jede Mutter kümmert sich um ihre kleinen Kinder."
  },
  {
    "id": "goethe-pronoun-sie",
    "kind": "pronoun",
    "german": "sie",
    "meaning": "she / you (polite)",
    "topic": "Grammar helpers",
    "example": "Wie heißt sie?"
  },
  {
    "id": "goethe-verb-sitzen",
    "kind": "verb",
    "german": "sitzen",
    "meaning": "to sit",
    "topic": "Everyday actions",
    "example": "Wo sitzen Sie?"
  },
  {
    "id": "goethe-other-so",
    "kind": "other",
    "german": "so",
    "meaning": "like this / so / as",
    "topic": "Everyday communication",
    "example": "Sie müssen das so machen!"
  },
  {
    "id": "goethe-noun-sofa",
    "kind": "noun",
    "german": "Sofa",
    "meaning": "sofa",
    "topic": "Everyday communication",
    "example": "Das Sofa ist neu.",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-other-sofort",
    "kind": "other",
    "german": "sofort",
    "meaning": "immediately",
    "topic": "Everyday communication",
    "example": "Bitte antworten Sie sofort."
  },
  {
    "id": "goethe-noun-sohn",
    "kind": "noun",
    "german": "Sohn",
    "meaning": "son",
    "topic": "Everyday communication",
    "example": "Das ist Hans, mein Sohn.",
    "article": "der",
    "plural": "Söhne"
  },
  {
    "id": "goethe-verb-sollen",
    "kind": "verb",
    "german": "sollen",
    "meaning": "should",
    "topic": "Modal verbs",
    "example": "Soll ich kommen?",
    "conjugation": { "ich": "soll", "du": "sollst", "er/sie/es": "soll", "wir": "sollen", "ihr": "sollt", "sie/Sie": "sollen" }
  },
  {
    "id": "goethe-noun-sonne",
    "kind": "noun",
    "german": "Sonne",
    "meaning": "sun",
    "topic": "Everyday communication",
    "example": "Die Sonne scheint.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-other-spät",
    "kind": "other",
    "german": "spät",
    "meaning": "late",
    "topic": "Everyday communication",
    "example": "Es ist schon spät, ich muss gehen."
  },
  {
    "id": "goethe-other-später",
    "kind": "other",
    "german": "später",
    "meaning": "later",
    "topic": "Everyday communication",
    "example": "Das können wir später machen."
  },
  {
    "id": "goethe-noun-speisekarte",
    "kind": "noun",
    "german": "Speisekarte",
    "meaning": "menu",
    "topic": "Everyday communication",
    "example": "Bringen Sie mir die Speisekarte, bitte.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-verb-spielen",
    "kind": "verb",
    "german": "spielen",
    "meaning": "to play",
    "topic": "People",
    "example": "Die Kinder spielen draußen."
  },
  {
    "id": "goethe-noun-sport",
    "kind": "noun",
    "german": "Sport",
    "meaning": "sport",
    "topic": "Leisure & nature",
    "example": "Ich mache viel Sport.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-noun-sprache",
    "kind": "noun",
    "german": "Sprache",
    "meaning": "language",
    "topic": "Everyday communication",
    "example": "Welche Sprachen sprichst du?",
    "article": "die",
    "plural": "Sprachen"
  },
  {
    "id": "goethe-verb-sprechen",
    "kind": "verb",
    "german": "sprechen",
    "meaning": "to speak",
    "topic": "Everyday actions",
    "example": "Kann ich (mit) Herrn Klein sprechen?"
  },
  {
    "id": "goethe-noun-stadt",
    "kind": "noun",
    "german": "Stadt",
    "meaning": "town / city",
    "topic": "Everyday communication",
    "example": "Heidelberg ist eine alte Stadt.",
    "article": "die",
    "plural": "Städte"
  },
  {
    "id": "goethe-verb-stehen",
    "kind": "verb",
    "german": "stehen",
    "meaning": "to be (written) / to be (located)",
    "topic": "Time & calendar",
    "example": "Ich glaube es nicht, aber es steht in der Zeitung."
  },
  {
    "id": "goethe-noun-stelle",
    "kind": "noun",
    "german": "Stelle",
    "meaning": "job / position",
    "topic": "Everyday communication",
    "example": "Ich habe eine neue Stelle.",
    "article": "die",
    "plural": "Stellen"
  },
  {
    "id": "goethe-verb-stellen",
    "kind": "verb",
    "german": "stellen",
    "meaning": "to put",
    "topic": "Everyday actions",
    "example": "Stell die Tasche rechts in die Ecke!"
  },
  {
    "id": "goethe-noun-stock",
    "kind": "noun",
    "german": "Stock",
    "meaning": "floor (of a building)",
    "topic": "Home",
    "example": "Unsere Wohnung liegt im ersten Stock.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-noun-straße",
    "kind": "noun",
    "german": "Straße",
    "meaning": "street",
    "topic": "Travel & directions",
    "example": "In welcher Straße wohnen Sie?",
    "article": "die",
    "plural": "Straßen"
  },
  {
    "id": "goethe-noun-straßenbahn",
    "kind": "noun",
    "german": "Straßenbahn",
    "meaning": "tram",
    "topic": "Travel & directions",
    "example": "Wo fährt die Straßenbahn ab?",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-noun-student",
    "kind": "noun",
    "german": "Student",
    "meaning": "student",
    "topic": "Everyday communication",
    "example": "Ich bin Studentin.",
    "article": "der",
    "plural": "Studenten"
  },
  {
    "id": "goethe-verb-studieren",
    "kind": "verb",
    "german": "studieren",
    "meaning": "to study",
    "topic": "Everyday actions",
    "example": "Ich studiere in Mainz."
  },
  {
    "id": "goethe-noun-studium",
    "kind": "noun",
    "german": "Studium",
    "meaning": "degree course",
    "topic": "Everyday communication",
    "example": "Das Studium beginnt im Oktober.",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-noun-stunde",
    "kind": "noun",
    "german": "Stunde",
    "meaning": "hour",
    "topic": "Everyday communication",
    "example": "Ich bin in einer Stunde zurück.",
    "article": "die",
    "plural": "Stunden"
  },
  {
    "id": "goethe-verb-suchen",
    "kind": "verb",
    "german": "suchen",
    "meaning": "to look / search for",
    "topic": "Everyday actions",
    "example": "Suchst du etwas?"
  },
  {
    "id": "goethe-verb-tanzen",
    "kind": "verb",
    "german": "tanzen",
    "meaning": "to dance",
    "topic": "Everyday actions",
    "example": "Tanzen Sie gern?"
  },
  {
    "id": "goethe-noun-tasche",
    "kind": "noun",
    "german": "Tasche",
    "meaning": "bag",
    "topic": "Everyday communication",
    "example": "Ich habe die Schlüssel in der Tasche.",
    "article": "die",
    "plural": "Taschen"
  },
  {
    "id": "goethe-noun-taxi",
    "kind": "noun",
    "german": "Taxi",
    "meaning": "taxi",
    "topic": "Time & calendar",
    "example": "Es gibt heute keinen Bus mehr. Er fährt mit dem Taxi.",
    "article": "das",
    "plural": "Taxis"
  },
  {
    "id": "goethe-noun-tee",
    "kind": "noun",
    "german": "Tee",
    "meaning": "tea",
    "topic": "Time & calendar",
    "example": "Ich trinke morgens immer Tee.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-noun-teil",
    "kind": "noun",
    "german": "Teil",
    "meaning": "part",
    "topic": "Everyday communication",
    "example": "Lies bitte auch den zweiten Teil.",
    "article": "der",
    "plural": "Teile"
  },
  {
    "id": "goethe-noun-telefon",
    "kind": "noun",
    "german": "Telefon",
    "meaning": "telephone",
    "topic": "Everyday communication",
    "example": "Haben Sie ein Telefon?",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-verb-telefonieren",
    "kind": "verb",
    "german": "telefonieren",
    "meaning": "to telephone",
    "topic": "Everyday actions",
    "example": "Darf ich mal telefonieren?"
  },
  {
    "id": "goethe-noun-termin",
    "kind": "noun",
    "german": "Termin",
    "meaning": "appointment",
    "topic": "Everyday communication",
    "example": "Am besten machen wir sofort einen Termin.",
    "article": "der",
    "plural": "Termine"
  },
  {
    "id": "goethe-noun-test",
    "kind": "noun",
    "german": "Test",
    "meaning": "test",
    "topic": "Everyday communication",
    "example": "Der Test war einfach.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-other-teuer",
    "kind": "other",
    "german": "teuer",
    "meaning": "expensive",
    "topic": "Everyday communication",
    "example": "Das ist mir zu teuer."
  },
  {
    "id": "goethe-noun-text",
    "kind": "noun",
    "german": "Text",
    "meaning": "text",
    "topic": "Leisure & nature",
    "example": "Lesen Sie bitte diesen Text.",
    "article": "der",
    "plural": "Texte"
  },
  {
    "id": "goethe-noun-thema",
    "kind": "noun",
    "german": "Thema",
    "meaning": "topic",
    "topic": "Food & drink",
    "example": "Wir sprechen heute über das Thema „Essen und Trinken“.",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-noun-ticket",
    "kind": "noun",
    "german": "Ticket",
    "meaning": "ticket",
    "topic": "Travel & directions",
    "example": "Wie viel kostet das Ticket?",
    "article": "das",
    "plural": "Tickets"
  },
  {
    "id": "goethe-noun-tisch",
    "kind": "noun",
    "german": "Tisch",
    "meaning": "table",
    "topic": "Everyday communication",
    "example": "Die Fotos liegen auf dem Tisch.",
    "article": "der",
    "plural": "Tische"
  },
  {
    "id": "goethe-noun-tochter",
    "kind": "noun",
    "german": "Tochter",
    "meaning": "daughter",
    "topic": "Everyday communication",
    "example": "Das ist meine Tochter Katharina.",
    "article": "die",
    "plural": "Töchter"
  },
  {
    "id": "goethe-noun-toilette",
    "kind": "noun",
    "german": "Toilette",
    "meaning": "toilet",
    "topic": "Everyday communication",
    "example": "Wo ist die Toilette, bitte?",
    "article": "die",
    "plural": "Toiletteen"
  },
  {
    "id": "goethe-noun-tomate",
    "kind": "noun",
    "german": "Tomate",
    "meaning": "tomato",
    "topic": "Everyday communication",
    "example": "Die Tomate ist noch grün.",
    "article": "die",
    "plural": "Tomaten"
  },
  {
    "id": "goethe-other-tot",
    "kind": "other",
    "german": "tot",
    "meaning": "dead",
    "topic": "Everyday communication",
    "example": "Sein Vater ist schon lange tot."
  },
  {
    "id": "goethe-noun-treppe",
    "kind": "noun",
    "german": "Treppe",
    "meaning": "stairs",
    "topic": "Everyday communication",
    "example": "Die Toilette? Die Treppe hoch und dann links.",
    "article": "die",
    "plural": "Treppen"
  },
  {
    "id": "goethe-verb-trinken",
    "kind": "verb",
    "german": "trinken",
    "meaning": "to drink",
    "topic": "Food & drink",
    "example": "Möchtest du etwas trinken?"
  },
  {
    "id": "goethe-other-tschüss",
    "kind": "other",
    "german": "tschüss",
    "meaning": "...",
    "topic": "Everyday communication",
    "example": "Junge Leute sagen meistens „tschüss!“ und nicht „auf Wiedersehen“."
  },
  {
    "id": "goethe-verb-tun",
    "kind": "verb",
    "german": "tun",
    "meaning": "to do",
    "topic": "Everyday actions",
    "example": "Ich habe noch etwas zu tun."
  },
  {
    "id": "goethe-preposition-über",
    "kind": "preposition",
    "german": "über",
    "meaning": "across / above / over",
    "topic": "Travel & directions",
    "example": "Gehen Sie hier über die Straße."
  },
  {
    "id": "goethe-verb-übernachten",
    "kind": "verb",
    "german": "übernachten",
    "meaning": "to stay overnight",
    "topic": "Everyday actions",
    "example": "Du kannst bei mir übernachten."
  },
  {
    "id": "goethe-verb-überweisen",
    "kind": "verb",
    "german": "überweisen",
    "meaning": "to transfer",
    "topic": "Shopping & services",
    "example": "Sie können das Geld auch überweisen."
  },
  {
    "id": "goethe-noun-uhr",
    "kind": "noun",
    "german": "Uhr",
    "meaning": "o'clock / am / pm",
    "topic": "Time & calendar",
    "example": "Es ist vier Uhr.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-preposition-um",
    "kind": "preposition",
    "german": "um",
    "meaning": "at / around",
    "topic": "Time & calendar",
    "example": "Er kommt um sieben Uhr."
  },
  {
    "id": "goethe-verb-umziehen",
    "kind": "verb",
    "german": "umziehen",
    "meaning": "to move (residence)",
    "topic": "Time & calendar",
    "example": "Nächsten Monat ziehen wir um."
  },
  {
    "id": "goethe-conjunction-und",
    "kind": "conjunction",
    "german": "und",
    "meaning": "and",
    "topic": "Grammar helpers",
    "example": "Peter und Helmut sind meine Söhne."
  },
  {
    "id": "goethe-pronoun-unser",
    "kind": "pronoun",
    "german": "unser-",
    "meaning": "our",
    "topic": "Grammar helpers",
    "example": "Das ist unsere Lehrerin."
  },
  {
    "id": "goethe-verb-unten",
    "kind": "verb",
    "german": "unten",
    "meaning": "at the bottom",
    "topic": "Home",
    "example": "Er wohnt ganz unten im Haus."
  },
  {
    "id": "goethe-preposition-unter",
    "kind": "preposition",
    "german": "unter",
    "meaning": "below",
    "topic": "People",
    "example": "Unter uns wohnt eine Familie mit drei Kindern."
  },
  {
    "id": "goethe-noun-unterricht",
    "kind": "noun",
    "german": "Unterricht",
    "meaning": "class",
    "topic": "Time & calendar",
    "example": "Wir haben Unterricht von 8:00 bis 12:00 Uhr.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-verb-unterschreiben",
    "kind": "verb",
    "german": "unterschreiben",
    "meaning": "to sign",
    "topic": "Everyday actions",
    "example": "Wo muss ich unterschreiben?"
  },
  {
    "id": "goethe-noun-unterschrift",
    "kind": "noun",
    "german": "Unterschrift",
    "meaning": "signature",
    "topic": "Everyday communication",
    "example": "Hier fehlt noch Ihre Unterschrift.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-noun-urlaub",
    "kind": "noun",
    "german": "Urlaub",
    "meaning": "holiday",
    "topic": "Leisure & nature",
    "example": "Ich nehme im September Urlaub.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-noun-vater",
    "kind": "noun",
    "german": "Vater",
    "meaning": "father",
    "topic": "Study & work",
    "example": "Mein Vater ist Arbeiter.",
    "article": "der",
    "plural": "Väter"
  },
  {
    "id": "goethe-verb-verboten",
    "kind": "verb",
    "german": "verboten",
    "meaning": "forbidden",
    "topic": "Everyday actions",
    "example": "Hier ist Rauchen verboten."
  },
  {
    "id": "goethe-verb-verdienen",
    "kind": "verb",
    "german": "verdienen",
    "meaning": "to earn",
    "topic": "Shopping & services",
    "example": "Ich verdiene 1.500 Euro im Monat."
  },
  {
    "id": "goethe-noun-verein",
    "kind": "noun",
    "german": "Verein",
    "meaning": "club",
    "topic": "Leisure & nature",
    "example": "Es gibt einen neuen Sportverein in der Stadt.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-other-verheiratet",
    "kind": "other",
    "german": "verheiratet",
    "meaning": "married",
    "topic": "People",
    "example": "Ich bin verheiratet und habe drei Kinder."
  },
  {
    "id": "goethe-verb-verkaufen",
    "kind": "verb",
    "german": "verkaufen",
    "meaning": "to sell",
    "topic": "Shopping & services",
    "example": "Er verkauft sein altes Auto."
  },
  {
    "id": "goethe-noun-verkäufer",
    "kind": "noun",
    "german": "Verkäufer",
    "meaning": "salesperson",
    "topic": "Home",
    "example": "Meine Mutter ist Verkäuferin im Kaufhaus.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-verb-vermieten",
    "kind": "verb",
    "german": "vermieten",
    "meaning": "to rent out",
    "topic": "Home",
    "example": "Die Wohnung ist schon vermietet."
  },
  {
    "id": "goethe-noun-vermieter",
    "kind": "noun",
    "german": "Vermieter",
    "meaning": "landlord",
    "topic": "Home",
    "example": "Unser Vermieter heißt Huber. Er wohnt auch hier.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-verb-verstehen",
    "kind": "verb",
    "german": "verstehen",
    "meaning": "to understand",
    "topic": "Everyday actions",
    "example": "Können Sie mich verstehen?"
  },
  {
    "id": "goethe-noun-verwandte",
    "kind": "noun",
    "german": "Verwandte",
    "meaning": "relative",
    "topic": "Everyday communication",
    "example": "Peter besucht seine Verwandten in Polen.",
    "article": "der",
    "plural": "Verwandten"
  },
  {
    "id": "goethe-other-viel",
    "kind": "other",
    "german": "viel",
    "meaning": "a lot",
    "topic": "Everyday communication",
    "example": "Hier regnet es viel."
  },
  {
    "id": "goethe-other-vielleicht",
    "kind": "other",
    "german": "vielleicht",
    "meaning": "perhaps / may(be)",
    "topic": "Everyday communication",
    "example": "Ich komme vielleicht mit dem Bus."
  },
  {
    "id": "goethe-preposition-von",
    "kind": "preposition",
    "german": "von",
    "meaning": "of (possessive “s\") / from",
    "topic": "Grammar helpers",
    "example": "Das Auto von Felix ist kaputt."
  },
  {
    "id": "goethe-preposition-vor",
    "kind": "preposition",
    "german": "vor",
    "meaning": "ago / in front of",
    "topic": "Grammar helpers",
    "example": "Der Termin war vor einer Stunde."
  },
  {
    "id": "goethe-noun-vorname",
    "kind": "noun",
    "german": "Vorname",
    "meaning": "first name",
    "topic": "People",
    "example": "Ich heiße Müller, mein Vorname ist Eva.",
    "article": "der",
    "plural": "Vornamen"
  },
  {
    "id": "goethe-noun-vorsicht",
    "kind": "noun",
    "german": "Vorsicht",
    "meaning": "… / attention",
    "topic": "Everyday communication",
    "example": "Vorsicht! Da kommt ein Auto.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-noun-vorwahl",
    "kind": "noun",
    "german": "Vorwahl",
    "meaning": "area code",
    "topic": "Everyday communication",
    "example": "Wie ist die Vorwahl von München?",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-verb-wandern",
    "kind": "verb",
    "german": "wandern",
    "meaning": "to hike",
    "topic": "Everyday actions",
    "example": "Wir wandern um den Chiemsee."
  },
  {
    "id": "goethe-other-wann",
    "kind": "other",
    "german": "wann",
    "meaning": "when",
    "topic": "Everyday communication",
    "example": "Wann bist du fertig?"
  },
  {
    "id": "goethe-verb-warten",
    "kind": "verb",
    "german": "warten",
    "meaning": "to wait",
    "topic": "Everyday actions",
    "example": "Können Sie ein paar Minuten warten?"
  },
  {
    "id": "goethe-other-warum",
    "kind": "other",
    "german": "warum",
    "meaning": "why",
    "topic": "Everyday communication",
    "example": "Warum kommt er nicht?"
  },
  {
    "id": "goethe-pronoun-was",
    "kind": "pronoun",
    "german": "was",
    "meaning": "what",
    "topic": "Grammar helpers",
    "example": "Was ist das?"
  },
  {
    "id": "goethe-other-was-für-ein",
    "kind": "other",
    "german": "was für ein",
    "meaning": "what kind of",
    "topic": "People",
    "example": "Was für eine Farbe möchten Sie?"
  },
  {
    "id": "goethe-noun-wasser",
    "kind": "noun",
    "german": "Wasser",
    "meaning": "water",
    "topic": "Everyday communication",
    "example": "Ein Glas Wasser, bitte.",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-verb-weg-sein",
    "kind": "verb",
    "german": "weg sein",
    "meaning": "to be gone",
    "topic": "Travel & directions",
    "example": "Herr Meier ist schon weg."
  },
  {
    "id": "goethe-verb-weh-tun",
    "kind": "verb",
    "german": "weh tun",
    "meaning": "to hurt",
    "topic": "Body & health",
    "example": "Ich muss zum Arzt. Mein Bein tut weh."
  },
  {
    "id": "goethe-other-weiblich",
    "kind": "other",
    "german": "weiblich",
    "meaning": "female",
    "topic": "Everyday communication",
    "example": "Kreuzen Sie bitte an: „weiblich“ oder „männlich“."
  },
  {
    "id": "goethe-noun-wein",
    "kind": "noun",
    "german": "Wein",
    "meaning": "wine",
    "topic": "Everyday communication",
    "example": "Nein danke, ich möchte keinen Wein.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-other-weit",
    "kind": "other",
    "german": "weit",
    "meaning": "far",
    "topic": "Travel & directions",
    "example": "Zum Bahnhof ist es nicht weit."
  },
  {
    "id": "goethe-other-weiter",
    "kind": "other",
    "german": "weiter",
    "meaning": "further",
    "topic": "Everyday communication",
    "example": "Der Bus fährt nicht weiter."
  },
  {
    "id": "goethe-other-welch",
    "kind": "other",
    "german": "welch-",
    "meaning": "which",
    "topic": "Everyday communication",
    "example": "Welches Buch möchtest du?"
  },
  {
    "id": "goethe-noun-welt",
    "kind": "noun",
    "german": "Welt",
    "meaning": "world",
    "topic": "Everyday communication",
    "example": "Es gibt viele Probleme auf der Welt.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-other-wenig",
    "kind": "other",
    "german": "wenig",
    "meaning": "little / not very much",
    "topic": "Everyday communication",
    "example": "Ich habe leider nur wenig verstanden."
  },
  {
    "id": "goethe-pronoun-wer",
    "kind": "pronoun",
    "german": "wer",
    "meaning": "who",
    "topic": "Grammar helpers",
    "example": "Wer ist das?"
  },
  {
    "id": "goethe-verb-werden",
    "kind": "verb",
    "german": "werden",
    "meaning": "to become",
    "topic": "Body & health",
    "example": "Mein Sohn will Arzt werden."
  },
  {
    "id": "goethe-noun-wetter",
    "kind": "noun",
    "german": "Wetter",
    "meaning": "weather",
    "topic": "Leisure & nature",
    "example": "Wir hatten schlechtes Wetter.",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-other-wichtig",
    "kind": "other",
    "german": "wichtig",
    "meaning": "important",
    "topic": "Study & work",
    "example": "Dieses Formular ist sehr wichtig."
  },
  {
    "id": "goethe-other-wie",
    "kind": "other",
    "german": "wie",
    "meaning": "what / like / as / how / …",
    "topic": "Everyday communication",
    "example": "Wie heißt du?"
  },
  {
    "id": "goethe-other-wie-viel",
    "kind": "other",
    "german": "wie viel",
    "meaning": "how much",
    "topic": "Everyday communication",
    "example": "Wie viel Milch nehmen Sie?"
  },
  {
    "id": "goethe-verb-wiederholen",
    "kind": "verb",
    "german": "wiederholen",
    "meaning": "to repeat",
    "topic": "Everyday actions",
    "example": "Können Sie das bitte wiederholen?"
  },
  {
    "id": "goethe-noun-wiederhören",
    "kind": "noun",
    "german": "Wiederhören",
    "meaning": "…",
    "topic": "Everyday communication",
    "example": "Auf Wiederhören!",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-noun-wiedersehen",
    "kind": "noun",
    "german": "Wiedersehen",
    "meaning": "…",
    "topic": "Everyday communication",
    "example": "Auf Wiedersehen!",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-verb-willkommen",
    "kind": "verb",
    "german": "willkommen",
    "meaning": "…",
    "topic": "Everyday actions",
    "example": "Herzlich willkommen!"
  },
  {
    "id": "goethe-noun-wind",
    "kind": "noun",
    "german": "Wind",
    "meaning": "wind",
    "topic": "Everyday communication",
    "example": "Der Wind kommt aus Osten.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-pronoun-wir",
    "kind": "pronoun",
    "german": "wir",
    "meaning": "we",
    "topic": "Study & work",
    "example": "Wir lernen Deutsch."
  },
  {
    "id": "goethe-verb-wissen",
    "kind": "verb",
    "german": "wissen",
    "meaning": "to know",
    "topic": "Everyday actions",
    "example": "Weißt du, wie er heißt?"
  },
  {
    "id": "goethe-other-wo",
    "kind": "other",
    "german": "wo",
    "meaning": "where",
    "topic": "Leisure & nature",
    "example": "Wo waren Sie im Urlaub?"
  },
  {
    "id": "goethe-other-woher",
    "kind": "other",
    "german": "woher",
    "meaning": "from where",
    "topic": "Everyday communication",
    "example": "Woher kommen Sie?"
  },
  {
    "id": "goethe-verb-wohin",
    "kind": "verb",
    "german": "wohin",
    "meaning": "to where",
    "topic": "Everyday actions",
    "example": "Wohin fährt dieser Bus?"
  },
  {
    "id": "goethe-verb-wohnen",
    "kind": "verb",
    "german": "wohnen",
    "meaning": "to live",
    "topic": "Everyday actions",
    "example": "Ich wohne in München."
  },
  {
    "id": "goethe-noun-wohnung",
    "kind": "noun",
    "german": "Wohnung",
    "meaning": "flat",
    "topic": "Home",
    "example": "Seit wann haben Sie diese Wohnung?",
    "article": "die",
    "plural": "Wohnungen"
  },
  {
    "id": "goethe-verb-wollen",
    "kind": "verb",
    "german": "wollen",
    "meaning": "to want",
    "topic": "Modal verbs",
    "example": "Wollen Sie einen Kaffee trinken?",
    "conjugation": { "ich": "will", "du": "willst", "er/sie/es": "will", "wir": "wollen", "ihr": "wollt", "sie/Sie": "wollen" }
  },
  {
    "id": "goethe-noun-wort",
    "kind": "noun",
    "german": "Wort",
    "meaning": "word",
    "topic": "Everyday communication",
    "example": "Ich kenne das Wort nicht.",
    "article": "das",
    "plural": "Wörter"
  },
  {
    "id": "goethe-noun-wörterbuch",
    "kind": "noun",
    "german": "Wörterbuch",
    "meaning": "dictionary",
    "topic": "Everyday communication",
    "example": "In diesem Wörterbuch finden Sie mehr als 20.000 Wörter.",
    "article": "das",
    "plural": "Wörterbücher"
  },
  {
    "id": "goethe-other-wunderbar",
    "kind": "other",
    "german": "wunderbar",
    "meaning": "wonderful",
    "topic": "Food & drink",
    "example": "Das Essen schmeckt wunderbar."
  },
  {
    "id": "goethe-verb-zahlen",
    "kind": "verb",
    "german": "zahlen",
    "meaning": "to pay",
    "topic": "Shopping & services",
    "example": "Wir möchten zahlen, bitte!"
  },
  {
    "id": "goethe-noun-zeit",
    "kind": "noun",
    "german": "Zeit",
    "meaning": "time",
    "topic": "Time & calendar",
    "example": "Ich habe heute keine Zeit.",
    "article": "die",
    "plural": "—"
  },
  {
    "id": "goethe-noun-zeitung",
    "kind": "noun",
    "german": "Zeitung",
    "meaning": "newspaper",
    "topic": "Time & calendar",
    "example": "Ich lese gern Zeitung.",
    "article": "die",
    "plural": "Zeitungen"
  },
  {
    "id": "goethe-noun-zigarette",
    "kind": "noun",
    "german": "Zigarette",
    "meaning": "cigarette",
    "topic": "Everyday communication",
    "example": "Wie teuer sind die Zigaretten?",
    "article": "die",
    "plural": "Zigaretten"
  },
  {
    "id": "goethe-noun-zimmer",
    "kind": "noun",
    "german": "Zimmer",
    "meaning": "room",
    "topic": "Home",
    "example": "Das Zimmer ist groß.",
    "article": "das",
    "plural": "—"
  },
  {
    "id": "goethe-noun-zoll",
    "kind": "noun",
    "german": "Zoll",
    "meaning": "customs",
    "topic": "Everyday communication",
    "example": "Wir müssen noch durch den Zoll.",
    "article": "der",
    "plural": "—"
  },
  {
    "id": "goethe-preposition-zu",
    "kind": "preposition",
    "german": "zu",
    "meaning": "to / by / at",
    "topic": "Travel & directions",
    "example": "Der Bus fährt zum Bahnhof."
  },
  {
    "id": "goethe-verb-zu-sein",
    "kind": "verb",
    "german": "zu sein",
    "meaning": "to be closed",
    "topic": "Everyday actions",
    "example": "Die Tür ist zu."
  },
  {
    "id": "goethe-verb-zufrieden",
    "kind": "verb",
    "german": "zufrieden",
    "meaning": "happy",
    "topic": "Home",
    "example": "Ich bin mit der Wohnung zufrieden."
  },
  {
    "id": "goethe-noun-zug",
    "kind": "noun",
    "german": "Zug",
    "meaning": "train",
    "topic": "Travel & directions",
    "example": "Ich fahre gern mit dem Zug.",
    "article": "der",
    "plural": "Züge"
  },
  {
    "id": "goethe-phrase-zum-beispiel-z-b",
    "kind": "phrase",
    "german": "zum Beispiel/z. B.",
    "meaning": "for example",
    "topic": "Study & work",
    "example": "Viele meiner Verwandten, z. B. meine beiden Brüder, arbeiten auch hier."
  },
  {
    "id": "goethe-other-zurück",
    "kind": "other",
    "german": "zurück",
    "meaning": "return / back",
    "topic": "Everyday communication",
    "example": "Einmal Frankfurt und zurück."
  },
  {
    "id": "goethe-other-zurzeit",
    "kind": "other",
    "german": "zurzeit",
    "meaning": "at the moment",
    "topic": "Time & calendar",
    "example": "Zurzeit habe ich sehr viel zu tun."
  },
  {
    "id": "goethe-verb-zusammen",
    "kind": "verb",
    "german": "zusammen",
    "meaning": "together",
    "topic": "Food & drink",
    "example": "Sollen wir zusammen essen gehen?"
  },
  {
    "id": "goethe-verb-zwischen",
    "kind": "verb",
    "german": "zwischen",
    "meaning": "between",
    "topic": "Everyday actions",
    "example": "Heidelberg liegt zwischen Frankfurt und Stuttgart."
  }
];

// The PDF abbreviates some plurals and omits others. These corrections expand
// the usable forms; a remaining dash is reserved for plural-only nouns or nouns
// that normally have no plural in their A1 meaning.
const WORD_FIXES: Record<string, Partial<VocabWord>> = {
  "goethe-noun-abfahrt": { plural: "Abfahrten" },
  "goethe-noun-abflug": { plural: "Abflüge" },
  "goethe-noun-absender": { plural: "Absender" },
  "goethe-noun-alter": { plural: "Alter" },
  "goethe-noun-anfang": { plural: "Anfänge" },
  "goethe-noun-ankunft": { plural: "Ankünfte" },
  "goethe-noun-anmeldung": { plural: "Anmeldungen" },
  "goethe-noun-anrede": { plural: "Anreden" },
  "goethe-noun-anrufbeantworter": { plural: "Anrufbeantworter" },
  "goethe-noun-anschluss": { plural: "Anschlüsse" },
  "goethe-noun-ausflug": { plural: "Ausflüge" },
  "goethe-noun-ausgang": { plural: "Ausgänge" },
  "goethe-noun-ausweis": { plural: "Ausweise" },
  "goethe-noun-automat": { plural: "Automaten" },
  "goethe-noun-bäckerei": { plural: "Bäckereien" },
  "goethe-noun-bad": { plural: "Bäder" },
  "goethe-noun-bahnhof": { plural: "Bahnhöfe" },
  "goethe-noun-bahnsteig": { plural: "Bahnsteige" },
  "goethe-noun-balkon": { plural: "Balkone" },
  // Bank is split in two (see SPLIT_WORDS): this entry is the money bank.
  "goethe-noun-bank": { meaning: "bank", plural: "Banken" },
  "goethe-noun-bauch": { plural: "Bäuche" },
  "goethe-noun-bier": { plural: "Biere" },
  "goethe-noun-blick": { plural: "Blicke" },
  "goethe-noun-bogen": { plural: "Bögen" },
  "goethe-noun-chef": { plural: "Chefs" },
  "goethe-noun-datum": { plural: "Daten" },
  "goethe-noun-disco": { plural: "Discos" },
  "goethe-noun-doktor": { plural: "Doktoren" },
  "goethe-noun-doppelzimmer": { plural: "Doppelzimmer" },
  "goethe-noun-dusche": { plural: "Duschen" },
  "goethe-noun-eingang": { plural: "Eingänge" },
  "goethe-noun-einladung": { plural: "Einladungen" },
  "goethe-noun-eintritt": { plural: "Eintritte" },
  "goethe-noun-einzelzimmer": { plural: "Einzelzimmer" },
  "goethe-noun-ende": { plural: "Enden" },
  "goethe-noun-essen": { plural: "Essen" },
  "goethe-noun-fahrer": { plural: "Fahrer" },
  "goethe-noun-familienname": { plural: "Familiennamen" },
  "goethe-noun-familienstand": { plural: "Familienstände" },
  "goethe-noun-feierabend": { plural: "Feierabende" },
  "goethe-noun-feiertag": { plural: "Feiertage" },
  "goethe-noun-feuer": { plural: "Feuer" },
  "goethe-noun-fieber": { plural: "Fieber" },
  "goethe-noun-firma": { plural: "Firmen" },
  "goethe-noun-flughafen": { plural: "Flughäfen" },
  "goethe-noun-flugzeug": { plural: "Flugzeuge" },
  "goethe-noun-freizeit": { plural: "Freizeiten" },
  "goethe-noun-frühstück": { plural: "Frühstücke" },
  "goethe-noun-fußball": { plural: "Fußbälle" },
  "goethe-noun-garten": { plural: "Gärten" },
  "goethe-noun-geburtsjahr": { plural: "Geburtsjahre" },
  "goethe-noun-geburtsort": { plural: "Geburtsorte" },
  "goethe-noun-geburtstag": { plural: "Geburtstage" },
  "goethe-noun-geld": { plural: "Gelder" },
  "goethe-noun-gemüse": { plural: "Gemüse" },
  "goethe-noun-gewicht": { plural: "Gewichte" },
  "goethe-noun-glückwunsch": { plural: "Glückwünsche" },
  "goethe-noun-größe": { plural: "Größen" },
  "goethe-noun-großmutter": { plural: "Großmütter" },
  "goethe-noun-großvater": { plural: "Großväter" },
  "goethe-noun-halbpension": { plural: "Halbpensionen" },
  "goethe-noun-halle": { plural: "Hallen" },
  "goethe-noun-hausmann": { plural: "Hausmänner" },
  "goethe-noun-heimat": { plural: "Heimaten" },
  "goethe-noun-herd": { plural: "Herde" },
  "goethe-noun-hilfe": { plural: "Hilfen" },
  "goethe-noun-internet": { plural: "Internets" },
  "goethe-noun-kaffee": { plural: "Kaffees" },
  "goethe-noun-kindergarten": { plural: "Kindergärten" },
  "goethe-noun-kiosk": { plural: "Kioske" },
  "goethe-noun-klasse": { plural: "Klassen" },
  "goethe-noun-konto": { plural: "Konten" },
  "goethe-noun-kopf": { plural: "Köpfe" },
  "goethe-noun-küche": { plural: "Küchen" },
  "goethe-noun-kuchen": { plural: "Kuchen" },
  "goethe-noun-kugelschreiber": { plural: "Kugelschreiber" },
  "goethe-noun-kühlschrank": { plural: "Kühlschränke" },
  "goethe-noun-leben": { plural: "Leben" },
  "goethe-noun-licht": { plural: "Lichter" },
  "goethe-noun-lokal": { plural: "Lokale" },
  "goethe-noun-meer": { plural: "Meere" },
  "goethe-noun-miete": { plural: "Mieten" },
  "goethe-noun-mitte": { plural: "Mitten" },
  "goethe-noun-moment": { plural: "Momente" },
  "goethe-noun-mund": { plural: "Münder" },
  "goethe-noun-öl": { plural: "Öle" },
  "goethe-noun-papier": { plural: "Papiere" },
  "goethe-noun-party": { plural: "Partys" },
  "goethe-noun-polizei": { plural: "Polizeien" },
  "goethe-noun-postleitzahl": { plural: "Postleitzahlen" },
  "goethe-noun-praktikum": { plural: "Praktika" },
  "goethe-noun-prüfung": { plural: "Prüfungen" },
  "goethe-noun-reise": { plural: "Reisen" },
  "goethe-noun-reiseführer": { plural: "Reiseführer" },
  "goethe-noun-reparatur": { plural: "Reparaturen" },
  "goethe-noun-rezeption": { plural: "Rezeptionen" },
  "goethe-noun-s-bahn": { plural: "S-Bahnen" },
  "goethe-noun-saft": { plural: "Säfte" },
  "goethe-noun-salat": { plural: "Salate" },
  "goethe-noun-salz": { plural: "Salze" },
  "goethe-noun-schlüssel": { plural: "Schlüssel" },
  "goethe-noun-schule": { plural: "Schulen" },
  "goethe-noun-schwimmbad": { plural: "Schwimmbäder" },
  "goethe-noun-see": { plural: "Seen" },
  "goethe-noun-sofa": { plural: "Sofas" },
  "goethe-noun-sonne": { plural: "Sonnen" },
  "goethe-noun-speisekarte": { plural: "Speisekarten" },
  "goethe-noun-straßenbahn": { plural: "Straßenbahnen" },
  "goethe-noun-studium": { plural: "Studien" },
  "goethe-noun-tee": { plural: "Tees" },
  "goethe-noun-telefon": { plural: "Telefone" },
  "goethe-noun-test": { plural: "Tests" },
  "goethe-noun-thema": { plural: "Themen" },
  "goethe-noun-unterschrift": { plural: "Unterschriften" },
  "goethe-noun-urlaub": { plural: "Urlaube" },
  "goethe-noun-verein": { plural: "Vereine" },
  "goethe-noun-vermieter": { plural: "Vermieter" },
  "goethe-noun-vorwahl": { plural: "Vorwahlen" },
  "goethe-noun-wasser": { plural: "Wässer" },
  "goethe-noun-wein": { plural: "Weine" },
  "goethe-noun-welt": { plural: "Welten" },
  "goethe-noun-wind": { plural: "Winde" },
  "goethe-noun-zeit": { plural: "Zeiten" },
  "goethe-noun-zoll": { plural: "Zölle" },
  "goethe-noun-ausländer": { plural: "Ausländer" },
  "goethe-noun-brötchen": { plural: "Brötchen" },
  "goethe-noun-computer": { plural: "Computer" },
  "goethe-noun-drucker": { plural: "Drucker" },
  "goethe-noun-empfänger": { plural: "Empfänger" },
  "goethe-noun-fehler": { plural: "Fehler" },
  "goethe-noun-frau": { meaning: "woman / Ms", plural: "Frauen" },
  "goethe-noun-hähnchen": { plural: "Hähnchen" },
  "goethe-noun-haltestelle": { plural: "Haltestellen" },
  "goethe-noun-koffer": { plural: "Koffer" },
  "goethe-noun-lehrer": { plural: "Lehrer" },
  "goethe-noun-mädchen": { plural: "Mädchen" },
  "goethe-noun-partner": { plural: "Partner" },
  "goethe-noun-schinken": { plural: "Schinken" },
  "goethe-noun-schüler": { plural: "Schüler" },
  "goethe-noun-toilette": { plural: "Toiletten" },
  "goethe-noun-verkäufer": { plural: "Verkäufer" },
  "goethe-noun-zimmer": { plural: "Zimmer" },
  "goethe-noun-appetit": { meaning: "appetite", plural: "Appetite" },
  "goethe-noun-brot": { meaning: "bread" },
  "goethe-noun-bahn": { meaning: "train / railway", plural: "Bahnen" },
  "goethe-noun-geschäft": { meaning: "shop / store / business" },
  "goethe-noun-karte": { meaning: "card / map / menu" },
  "goethe-noun-kasse": { meaning: "checkout / till / cash desk", plural: "Kassen" },
  "goethe-noun-laden": { meaning: "shop / store" },
  "goethe-noun-platz": { meaning: "seat / place / square" },
  "goethe-noun-schalter": { meaning: "counter / switch", plural: "Schalter" },
  "goethe-noun-schild": { meaning: "sign / notice" },
  "goethe-noun-stelle": { meaning: "job / position / place" },
  "goethe-noun-stock": { meaning: "floor / storey", plural: "Stockwerke" },
  "goethe-other-eilig": { meaning: "in a hurry" },
  "goethe-noun-entschuldigung": {
    meaning: "excuse / apology",
    plural: "Entschuldigungen",
  },
  "goethe-other-fertig": { meaning: "finished / ready / done" },
  "goethe-noun-freundin": {
    meaning: "female friend / girlfriend",
    plural: "Freundinnen",
  },
  "goethe-noun-führung": { meaning: "guided tour", plural: "Führungen" },
  "goethe-other-gern-e": { meaning: "gladly / like to" },
  "goethe-noun-gleis": { meaning: "railway track / platform" },
  "goethe-other-herzlich": { meaning: "warm / heartfelt" },
  "goethe-noun-hochzeit": { meaning: "wedding", plural: "Hochzeiten" },
  "goethe-other-kaputt": { meaning: "broken" },
  "goethe-verb-liegen": { meaning: "to lie / be located" },
  "goethe-noun-mensch": { meaning: "person / human" },
  "goethe-other-nichts": { meaning: "nothing" },
  "goethe-noun-ordnung": {
    meaning: "order / okay (in Ordnung)",
    plural: "Ordnungen",
  },
  "goethe-noun-praxis": {
    meaning: "practice / doctor's office",
    plural: "Praxen",
  },
  "goethe-other-richtig": { meaning: "correct / right" },
  "goethe-noun-schluss": { meaning: "end / finish", plural: "Schlüsse" },
  "goethe-other-tschüss": { meaning: "bye" },
  "goethe-noun-uhr": { meaning: "clock / watch / o'clock", plural: "Uhren" },
  "goethe-noun-vorsicht": { meaning: "caution / watch out" },
  "goethe-noun-wiederhören": { meaning: "goodbye (on the phone)" },
  "goethe-noun-wiedersehen": { meaning: "goodbye / see you" },
  "goethe-verb-willkommen": { kind: "other", meaning: "welcome" },
  "goethe-verb-bis": { kind: "preposition", meaning: "until / as far as" },
  "goethe-verb-bisschen": { kind: "other", meaning: "a little" },
  "goethe-verb-daneben": { kind: "other", meaning: "next to it" },
  "goethe-verb-draußen": { kind: "other", meaning: "outside" },
  "goethe-verb-gegen": { kind: "preposition", meaning: "against / around" },
  "goethe-verb-morgen": { kind: "other", meaning: "tomorrow", example: "Die Schule beginnt morgen um 10 Uhr." },
  "goethe-verb-nach": {
    kind: "preposition",
    meaning: "to / after / past (time)",
  },
  "goethe-verb-oben": { kind: "other", meaning: "upstairs / above" },
  "goethe-verb-unten": { kind: "other", meaning: "downstairs / below" },
  "goethe-verb-wohin": { kind: "other", meaning: "where to" },
  "goethe-verb-zwischen": { kind: "preposition", meaning: "between" },
  // sein is split in two (see SPLIT_WORDS): this entry keeps its id and progress as the verb.
  "goethe-other-sein": { kind: "verb", meaning: "to be", example: "Herr Müller ist heute nicht zu Hause." },
  "goethe-noun-glas": { meaning: "glass (for drinking)" },
  "goethe-other-gut": { meaning: "good / well" },
  "goethe-verb-machen": { meaning: "to do / to make / to come to (a price)" },
  "goethe-other-wie": { meaning: "how / what / like / as" },
};

// Topic corrections (2026-12-19). The source list's topics often came from the example
// sentence (Milch in Home, Bruder in Food & drink); each word is now in the topic of its meaning.
// Topic only filters lists: saved progress and sessions use ids, so moving a word is safe.
const TOPIC_FIXES: Record<string, string> = {
  // Body & health
  "goethe-noun-auge": "Body & health", "goethe-noun-haar": "Body & health", "goethe-noun-hand": "Body & health", "goethe-other-krank": "Body & health",
  "goethe-other-müde": "Body & health", "goethe-noun-mund": "Body & health", "goethe-noun-praxis": "Body & health",
  // Everyday actions
  "goethe-verb-sich-freuen": "Everyday actions", "goethe-verb-aufhören": "Everyday actions", "goethe-verb-aufstehen": "Everyday actions", "goethe-verb-bleiben": "Everyday actions",
  "goethe-verb-brauchen": "Everyday actions", "goethe-verb-bringen": "Everyday actions", "goethe-verb-drücken": "Everyday actions", "goethe-verb-einladen": "Everyday actions",
  "goethe-verb-fehlen": "Everyday actions", "goethe-verb-holen": "Everyday actions", "goethe-verb-kennen": "Everyday actions", "goethe-verb-kriegen": "Everyday actions",
  "goethe-verb-lachen": "Everyday actions", "goethe-verb-laufen": "Everyday actions", "goethe-verb-liegen": "Everyday actions", "goethe-verb-machen": "Everyday actions",
  "goethe-verb-mitbringen": "Everyday actions", "goethe-verb-nehmen": "Everyday actions", "goethe-verb-reparieren": "Everyday actions", "goethe-verb-schreiben": "Everyday actions",
  "goethe-other-sein": "Everyday actions", "goethe-verb-sich-kümmern": "Everyday actions", "goethe-verb-stehen": "Everyday actions", "goethe-verb-weg-sein": "Everyday actions",
  "goethe-verb-werden": "Everyday actions",
  // Everyday communication
  "goethe-verb-anrufen": "Everyday communication", "goethe-other-ausländisch": "Everyday communication", "goethe-other-bei-uns": "Everyday communication", "goethe-other-besser": "Everyday communication",
  "goethe-other-best": "Everyday communication", "goethe-other-bitte": "Everyday communication", "goethe-other-breit": "Everyday communication", "goethe-verb-buchstabieren": "Everyday communication",
  "goethe-other-einfach": "Everyday communication", "goethe-noun-empfänger": "Everyday communication", "goethe-other-gern-e": "Everyday communication", "goethe-noun-gespräch": "Everyday communication",
  "goethe-other-glücklich": "Everyday communication", "goethe-noun-glückwunsch": "Everyday communication", "goethe-verb-gratulieren": "Everyday communication", "goethe-noun-gruß": "Everyday communication",
  "goethe-noun-handy": "Everyday communication", "goethe-other-hell": "Everyday communication", "goethe-other-international": "Everyday communication", "goethe-noun-karte": "Everyday communication",
  "goethe-other-leicht": "Everyday communication", "goethe-other-leider": "Everyday communication", "goethe-verb-lieber": "Everyday communication", "goethe-other-möglich": "Everyday communication",
  "goethe-other-nein": "Everyday communication", "goethe-other-noch-einmal": "Everyday communication", "goethe-noun-nummer": "Everyday communication", "goethe-other-ruhig": "Everyday communication",
  "goethe-other-schön": "Everyday communication", "goethe-verb-telefonieren": "Everyday communication", "goethe-verb-verboten": "Everyday communication", "goethe-other-wichtig": "Everyday communication",
  "goethe-verb-willkommen": "Everyday communication", "goethe-other-wunderbar": "Everyday communication", "goethe-noun-zeitung": "Everyday communication", "goethe-verb-zufrieden": "Everyday communication",
  "goethe-phrase-zum-beispiel-z-b": "Everyday communication", "goethe-verb-zusammen": "Everyday communication",
  // Food & drink
  "goethe-noun-appetit": "Food & drink", "goethe-noun-banane": "Food & drink", "goethe-noun-bier": "Food & drink", "goethe-noun-birne": "Food & drink",
  "goethe-noun-butter": "Food & drink", "goethe-noun-caf": "Food & drink", "goethe-noun-flasche": "Food & drink", "goethe-noun-getränk": "Food & drink",
  "goethe-noun-glas": "Food & drink", "goethe-noun-hähnchen": "Food & drink", "goethe-noun-kartoffel": "Food & drink", "goethe-verb-kochen": "Food & drink",
  "goethe-noun-kuchen": "Food & drink", "goethe-noun-lebensmittel-pl": "Food & drink", "goethe-noun-lokal": "Food & drink", "goethe-noun-milch": "Food & drink",
  "goethe-noun-obst": "Food & drink", "goethe-noun-öl": "Food & drink", "goethe-noun-reis": "Food & drink", "goethe-noun-salat": "Food & drink",
  "goethe-noun-salz": "Food & drink", "goethe-verb-schmecken": "Food & drink", "goethe-noun-speisekarte": "Food & drink", "goethe-noun-tee": "Food & drink",
  "goethe-noun-tomate": "Food & drink", "goethe-noun-wasser": "Food & drink", "goethe-noun-wein": "Food & drink",
  // Grammar helpers
  "goethe-preposition-ab": "Grammar helpers", "goethe-conjunction-aber": "Grammar helpers", "goethe-other-all": "Grammar helpers", "goethe-preposition-an": "Grammar helpers",
  "goethe-other-ander": "Grammar helpers", "goethe-other-auch": "Grammar helpers", "goethe-preposition-auf": "Grammar helpers", "goethe-other-beide": "Grammar helpers",
  "goethe-verb-bis": "Grammar helpers", "goethe-verb-bisschen": "Grammar helpers", "goethe-other-das": "Grammar helpers", "goethe-conjunction-denn": "Grammar helpers",
  "goethe-other-der": "Grammar helpers", "goethe-other-die": "Grammar helpers", "goethe-other-dies": "Grammar helpers", "goethe-other-dir": "Grammar helpers",
  "goethe-preposition-durch": "Grammar helpers", "goethe-other-ein": "Grammar helpers", "goethe-pronoun-euer": "Grammar helpers", "goethe-verb-gegen": "Grammar helpers",
  "goethe-phrase-ihm-ihr": "Grammar helpers", "goethe-other-jed": "Grammar helpers", "goethe-other-kein": "Grammar helpers", "goethe-pronoun-man": "Grammar helpers",
  "goethe-other-mehr": "Grammar helpers", "goethe-other-mein": "Grammar helpers", "goethe-other-meist": "Grammar helpers", "goethe-preposition-mit": "Grammar helpers",
  "goethe-verb-nach": "Grammar helpers", "goethe-other-nicht": "Grammar helpers", "goethe-other-nichts": "Grammar helpers", "goethe-other-nur": "Grammar helpers",
  "goethe-conjunction-oder": "Grammar helpers", "goethe-preposition-ohne": "Grammar helpers", "goethe-other-sich": "Grammar helpers", "goethe-preposition-über": "Grammar helpers",
  "goethe-preposition-unter": "Grammar helpers", "goethe-other-viel": "Grammar helpers", "goethe-other-wann": "Grammar helpers", "goethe-other-warum": "Grammar helpers",
  "goethe-other-was-für-ein": "Grammar helpers", "goethe-other-welch": "Grammar helpers", "goethe-other-wenig": "Grammar helpers", "goethe-other-wie": "Grammar helpers",
  "goethe-other-wie-viel": "Grammar helpers", "goethe-pronoun-wir": "Grammar helpers", "goethe-other-wo": "Grammar helpers", "goethe-other-woher": "Grammar helpers",
  "goethe-verb-wohin": "Grammar helpers", "goethe-preposition-zu": "Grammar helpers", "goethe-verb-zwischen": "Grammar helpers",
  // Home
  "goethe-noun-aufzug": "Home", "goethe-noun-bad": "Home", "goethe-noun-herd": "Home", "goethe-noun-küche": "Home",
  "goethe-verb-oben": "Home", "goethe-noun-sofa": "Home", "goethe-noun-tisch": "Home", "goethe-noun-toilette": "Home",
  "goethe-noun-treppe": "Home", "goethe-verb-umziehen": "Home", "goethe-verb-wohnen": "Home",
  // Leisure & nature
  "goethe-noun-ausflug": "Leisure & nature", "goethe-noun-baum": "Leisure & nature", "goethe-noun-blume": "Leisure & nature", "goethe-noun-cd": "Leisure & nature",
  "goethe-noun-disco": "Leisure & nature", "goethe-verb-feiern": "Leisure & nature", "goethe-verb-fernsehen": "Leisure & nature", "goethe-noun-foto": "Leisure & nature",
  "goethe-noun-freizeit": "Leisure & nature", "goethe-noun-führung": "Leisure & nature", "goethe-noun-fußball": "Leisure & nature", "goethe-other-grad-celsius": "Leisure & nature",
  "goethe-verb-grillen": "Leisure & nature", "goethe-noun-hobby": "Leisure & nature", "goethe-noun-hund": "Leisure & nature", "goethe-noun-kino": "Leisure & nature",
  "goethe-noun-lied": "Leisure & nature", "goethe-noun-party": "Leisure & nature", "goethe-verb-rad-fahren": "Leisure & nature", "goethe-noun-regen": "Leisure & nature",
  "goethe-verb-regnen": "Leisure & nature", "goethe-verb-scheinen": "Leisure & nature", "goethe-noun-schwimmbad": "Leisure & nature", "goethe-verb-schwimmen": "Leisure & nature",
  "goethe-noun-see": "Leisure & nature", "goethe-noun-sonne": "Leisure & nature", "goethe-verb-spielen": "Leisure & nature", "goethe-verb-tanzen": "Leisure & nature",
  "goethe-verb-wandern": "Leisure & nature", "goethe-noun-wind": "Leisure & nature",
  // People
  "goethe-verb-sich-vorstellen": "People", "goethe-noun-alter": "People", "goethe-noun-ausländer": "People", "goethe-noun-bruder": "People",
  "goethe-noun-dame": "People", "goethe-other-bekannte": "People", "goethe-noun-erwachsene": "People", "goethe-noun-gast": "People",
  "goethe-noun-geburtsjahr": "People", "goethe-noun-geburtsort": "People", "goethe-noun-geschwister-pl": "People", "goethe-noun-großmutter": "People",
  "goethe-noun-großvater": "People", "goethe-noun-gruppe": "People", "goethe-verb-heiraten": "People", "goethe-noun-herr": "People",
  "goethe-noun-hochzeit": "People", "goethe-verb-kennenlernen": "People", "goethe-other-ledig": "People", "goethe-noun-leute-pl": "People",
  "goethe-noun-mann": "People", "goethe-other-männlich": "People", "goethe-noun-mensch": "People", "goethe-noun-oma": "People",
  "goethe-noun-opa": "People", "goethe-noun-partner": "People", "goethe-noun-partnerin": "People", "goethe-noun-schwester": "People",
  "goethe-noun-sohn": "People", "goethe-noun-tochter": "People", "goethe-noun-vater": "People", "goethe-noun-verwandte": "People",
  "goethe-other-weiblich": "People",
  // Shopping & services
  "goethe-noun-angebot": "Shopping & services", "goethe-noun-anmeldung": "Shopping & services", "goethe-noun-anzeige": "Shopping & services", "goethe-verb-auf-sein": "Shopping & services",
  "goethe-noun-bäckerei": "Shopping & services", "goethe-noun-größe": "Shopping & services", "goethe-other-günstig": "Shopping & services", "goethe-noun-jacke": "Shopping & services",
  "goethe-noun-kiosk": "Shopping & services", "goethe-noun-kleidung": "Shopping & services", "goethe-noun-kunde": "Shopping & services", "goethe-noun-polizei": "Shopping & services",
  "goethe-noun-preis": "Shopping & services", "goethe-noun-rechnung": "Shopping & services", "goethe-noun-reparatur": "Shopping & services", "goethe-noun-schalter": "Shopping & services",
  "goethe-noun-schuh": "Shopping & services", "goethe-noun-tasche": "Shopping & services", "goethe-other-teuer": "Shopping & services", "goethe-noun-verkäufer": "Shopping & services",
  "goethe-verb-zu-sein": "Shopping & services",
  // Study & work
  "goethe-verb-anklicken": "Study & work", "goethe-noun-beamte": "Study & work", "goethe-noun-bleistift": "Study & work", "goethe-noun-bogen": "Study & work",
  "goethe-noun-buch": "Study & work", "goethe-noun-buchstabe": "Study & work", "goethe-noun-chef": "Study & work", "goethe-noun-drucker": "Study & work",
  "goethe-noun-ergebnis": "Study & work", "goethe-noun-fehler": "Study & work", "goethe-noun-feierabend": "Study & work", "goethe-noun-hausfrau": "Study & work",
  "goethe-noun-hausmann": "Study & work", "goethe-noun-job": "Study & work", "goethe-noun-klasse": "Study & work", "goethe-noun-kollege": "Study & work",
  "goethe-noun-kugelschreiber": "Study & work", "goethe-noun-lehrer": "Study & work", "goethe-noun-lösung": "Study & work", "goethe-noun-papier": "Study & work",
  "goethe-noun-praktikum": "Study & work", "goethe-noun-satz": "Study & work", "goethe-other-selbstständig": "Study & work", "goethe-noun-stelle": "Study & work",
  "goethe-noun-student": "Study & work", "goethe-verb-studieren": "Study & work", "goethe-noun-studium": "Study & work", "goethe-noun-test": "Study & work",
  "goethe-noun-text": "Study & work", "goethe-noun-thema": "Study & work", "goethe-noun-unterricht": "Study & work", "goethe-verb-verdienen": "Study & work",
  "goethe-noun-wort": "Study & work", "goethe-noun-wörterbuch": "Study & work",
  // Time & calendar
  "goethe-noun-anfang": "Time & calendar", "goethe-other-bald": "Time & calendar", "goethe-other-dann": "Time & calendar", "goethe-noun-datum": "Time & calendar",
  "goethe-verb-dauern": "Time & calendar", "goethe-other-einmal": "Time & calendar", "goethe-noun-ende": "Time & calendar", "goethe-verb-enden": "Time & calendar",
  "goethe-noun-feiertag": "Time & calendar", "goethe-other-früher": "Time & calendar", "goethe-other-gerade": "Time & calendar", "goethe-other-gestern": "Time & calendar",
  "goethe-other-immer": "Time & calendar", "goethe-other-jetzt": "Time & calendar", "goethe-other-lange": "Time & calendar", "goethe-other-letzt": "Time & calendar",
  "goethe-noun-moment": "Time & calendar", "goethe-verb-morgen": "Time & calendar", "goethe-other-nie": "Time & calendar", "goethe-other-oft": "Time & calendar",
  "goethe-other-schon": "Time & calendar", "goethe-other-sofort": "Time & calendar", "goethe-other-spät": "Time & calendar", "goethe-other-später": "Time & calendar",
  "goethe-noun-stunde": "Time & calendar", "goethe-noun-termin": "Time & calendar",
  // Travel & directions
  "goethe-verb-abfliegen": "Travel & directions", "goethe-noun-anschluss": "Travel & directions", "goethe-noun-ausgang": "Travel & directions", "goethe-verb-aussteigen": "Travel & directions",
  "goethe-noun-ausweis": "Travel & directions", "goethe-noun-auto": "Travel & directions", "goethe-noun-bus": "Travel & directions", "goethe-other-da": "Travel & directions",
  "goethe-verb-daneben": "Travel & directions", "goethe-noun-doppelzimmer": "Travel & directions", "goethe-noun-dorf": "Travel & directions", "goethe-other-dort": "Travel & directions",
  "goethe-other-dorther": "Travel & directions", "goethe-other-dorthin": "Travel & directions", "goethe-verb-draußen": "Travel & directions", "goethe-noun-ecke": "Travel & directions",
  "goethe-noun-eingang": "Travel & directions", "goethe-noun-einzelzimmer": "Travel & directions", "goethe-noun-gepäck": "Travel & directions", "goethe-other-geradeaus": "Travel & directions",
  "goethe-noun-gleis": "Travel & directions", "goethe-other-gültig": "Travel & directions", "goethe-noun-halbpension": "Travel & directions", "goethe-noun-haltestelle": "Travel & directions",
  "goethe-other-hier": "Travel & directions", "goethe-verb-hinten": "Travel & directions", "goethe-noun-land": "Travel & directions", "goethe-noun-lkw": "Travel & directions",
  "goethe-noun-mitte": "Travel & directions", "goethe-noun-ort": "Travel & directions", "goethe-noun-plan": "Travel & directions", "goethe-noun-platz": "Travel & directions",
  "goethe-noun-sehenswürdigkeit": "Travel & directions", "goethe-noun-stadt": "Travel & directions", "goethe-noun-taxi": "Travel & directions", "goethe-verb-übernachten": "Travel & directions",
  "goethe-noun-welt": "Travel & directions", "goethe-noun-zoll": "Travel & directions", "goethe-other-zurück": "Travel & directions",
};

// Second meanings of words that had two in one entry. Each goes right after the entry named.
const SPLIT_WORDS: Array<{ after: string; word: VocabWord }> = [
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

export const GOETHE_WORDS: VocabWord[] = SOURCE_WORDS
  .filter((word) => word.id !== "goethe-noun-frauen")
  .flatMap((word) => [word, ...SPLIT_WORDS.filter((s) => s.after === word.id).map((s) => s.word)])
  .map((word): VocabWord => {
    const fixed = { ...word, ...WORD_FIXES[word.id], ...(TOPIC_FIXES[word.id] ? { topic: TOPIC_FIXES[word.id] } : {}) };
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

// Built-in hints for words whose English prompt matches (or is close to) another word's.
// Shown in the Hint box in Recall (English -> German) only; a personal hint replaces them.
// Never put the German answer in a hint (tests/unit/word-data.test.ts checks this).
export const DEFAULT_HINTS: Record<string, { en: string; uk: string }> = {
  // People and family
  "goethe-noun-arzt": { en: "physician, the usual word", uk: "лікар, звичайне слово" },
  "goethe-noun-doktor": { en: "colloquial, also the title Dr.", uk: "розмовне, також титул «доктор»" },
  "goethe-noun-großvater": { en: "neutral or formal word", uk: "нейтральне або офіційне слово" },
  "goethe-noun-opa": { en: "informal: grandpa", uk: "розмовне: дідусь" },
  "goethe-noun-großmutter": { en: "neutral or formal word", uk: "нейтральне або офіційне слово" },
  "goethe-noun-oma": { en: "informal: grandma", uk: "розмовне: бабуся" },
  "goethe-noun-ehemann": { en: "only means husband", uk: "тільки чоловік у шлюбі" },
  "goethe-noun-mann": { en: "man; also husband", uk: "чоловік (людина); також у шлюбі" },
  // Nouns
  "goethe-noun-ansage": { en: "general word, e.g. recorded on the phone", uk: "загальне слово, напр. запис у телефоні" },
  "goethe-noun-durchsage": { en: "over a loudspeaker (station, train)", uk: "через гучномовець (вокзал, поїзд)" },
  "goethe-noun-klasse": { en: "school class, group of pupils", uk: "шкільний клас, група учнів" },
  "goethe-noun-unterricht": { en: "lessons, teaching time", uk: "уроки, заняття" },
  "goethe-noun-essen": { en: "food, a meal", uk: "їжа, страва" },
  "goethe-noun-lebensmittel-pl": { en: "groceries (plural)", uk: "продукти (множина)" },
  "goethe-noun-licht": { en: "noun: the light, a lamp", uk: "іменник: світло, лампа" },
  "goethe-noun-automat": { en: "vending or ticket machine", uk: "автомат (квитки, напої)" },
  "goethe-noun-maschine": { en: "machine in general", uk: "машина, механізм загалом" },
  "goethe-noun-raum": { en: "room or space in general, e.g. a classroom", uk: "приміщення загалом, напр. аудиторія" },
  "goethe-noun-zimmer": { en: "room in a flat or hotel", uk: "кімната у квартирі чи готелі" },
  "goethe-noun-bahn": { en: "railway, rail travel in general", uk: "залізниця загалом" },
  "goethe-noun-zug": { en: "a train, the vehicle", uk: "поїзд, сам потяг" },
  "goethe-noun-geschäft": { en: "shop; also business", uk: "магазин; також бізнес" },
  "goethe-noun-laden": { en: "shop, often a small one", uk: "крамниця, часто невелика" },
  "goethe-noun-fahrkarte": { en: "for a bus or train", uk: "на автобус чи поїзд" },
  "goethe-noun-ticket": { en: "general word, e.g. for an event", uk: "загальне слово, напр. на захід" },
  "goethe-noun-bahnsteig": { en: "where you stand to get on", uk: "де стоять, щоб сісти в поїзд" },
  "goethe-noun-gleis": { en: "the track (with a number)", uk: "колія (з номером)" },
  "goethe-noun-ort": { en: "a location, village or town", uk: "місце, населений пункт" },
  "goethe-noun-platz": { en: "a seat or a town square", uk: "місце для сидіння або площа" },
  "goethe-noun-stelle": { en: "a post, a job position", uk: "посада, робоче місце" },
  "goethe-noun-karte": { en: "many uses: card, ticket, map, menu", uk: "багато значень: картка, квиток, мапа, меню" },
  "goethe-noun-plan": { en: "city map, or a schedule", uk: "план міста або розклад" },
  "goethe-noun-speisekarte": { en: "in a restaurant", uk: "у ресторані" },
  "goethe-noun-abfahrt": { en: "by train, bus or car", uk: "поїздом, автобусом чи машиною" },
  "goethe-noun-vorsicht": { en: "be careful", uk: "обережно" },
  "goethe-other-achtung": { en: "warning call; also attention", uk: "попередження; також увага" },
  "goethe-noun-auskunft": { en: "details you ask for", uk: "довідка, відомості" },
  "goethe-noun-information": { en: "the info desk; info", uk: "довідкове бюро; інформація" },
  "goethe-noun-job": { en: "informal word", uk: "розмовне слово" },
  "goethe-noun-schluss": { en: "the finish, closing (e.g. for today)", uk: "кінець, завершення (напр. на сьогодні)" },
  "goethe-noun-ende": { en: "the end of something (a street, a film)", uk: "кінець чогось (вулиці, фільму)" },
  // Adjectives and adverbs
  "goethe-other-billig": { en: "cheap, can sound negative", uk: "дешевий, іноді з негативним відтінком" },
  "goethe-other-günstig": { en: "good value, inexpensive", uk: "вигідний, недорогий" },
  "goethe-other-ausländisch": { en: "from another country", uk: "з іншої країни" },
  "goethe-other-fremd": { en: "strange, unfamiliar, new here", uk: "чужий, незнайомий, нетутешній" },
  "goethe-other-hell": { en: "adjective: bright, not dark", uk: "прикметник: світлий, не темний" },
  "goethe-other-leicht": { en: "not heavy; easy", uk: "не важкий; легкий" },
  "goethe-other-lang": { en: "length or size", uk: "довжина, розмір" },
  "goethe-other-lange": { en: "for a long time", uk: "довго (про час)" },
  "goethe-other-gerade": { en: "right now, at this moment", uk: "саме зараз, якраз" },
  "goethe-other-jetzt": { en: "now, the usual word", uk: "зараз, звичайне слово" },
  "goethe-other-gleich": { en: "the same; in a moment", uk: "однаковий; за мить" },
  "goethe-other-leise": { en: "not loud", uk: "тихий, не гучний" },
  "goethe-other-ruhig": { en: "calm, peaceful", uk: "спокійний" },
  "goethe-other-einfach": { en: "easy; a one-way ticket", uk: "простий; квиток в один бік" },
  "goethe-other-ledig": { en: "not married", uk: "неодружений" },
  "goethe-other-rechts": { en: "direction: on the right", uk: "напрямок: праворуч" },
  "goethe-other-richtig": { en: "correct", uk: "правильний" },
  "goethe-verb-bisschen": { en: "a little bit, after ein", uk: "трохи, після ein" },
  "goethe-other-wenig": { en: "few, not much", uk: "мало" },
  "goethe-other-kein": { en: "not a, none (before a noun)", uk: "жоден (перед іменником)" },
  "goethe-other-nein": { en: "the answer to a question", uk: "відповідь на питання" },
  "goethe-other-nicht": { en: "negates verbs and adjectives", uk: "заперечує дієслова і прикметники" },
  // Small words
  "goethe-other-der": { en: "masculine article", uk: "артикль чоловічого роду" },
  "goethe-other-die": { en: "feminine or plural article", uk: "артикль жіночого роду або множини" },
  "goethe-other-das": { en: "neuter article; also 'that'", uk: "артикль середнього роду; також «це»" },
  "goethe-pronoun-dich": { en: "accusative", uk: "знахідний відмінок (тебе)" },
  "goethe-other-dir": { en: "dative: to you", uk: "давальний відмінок (тобі)" },
  "goethe-pronoun-sie": { en: "she, also they; polite 'you' is capitalised", uk: "вона, також вони; ввічливе «Ви» пишеться з великої" },
  "goethe-pronoun-ihn": { en: "accusative", uk: "знахідний відмінок (його)" },
  "goethe-phrase-ihm-ihr": { en: "dative: to him / to her", uk: "давальний відмінок: йому / їй" },
  "goethe-other-da": { en: "there or here, pointing", uk: "там або тут, вказуючи" },
  "goethe-other-dort": { en: "there: a location", uk: "там: місце" },
  "goethe-other-dorthin": { en: "there: a direction", uk: "туди: напрямок" },
  "goethe-other-hier": { en: "here, the usual word", uk: "тут, звичайне слово" },
  "goethe-other-bei-uns": { en: "two words: at our place", uk: "два слова: у нас" },
  "goethe-preposition-ab": { en: "starting from a time", uk: "починаючи з (часу)" },
  "goethe-preposition-aus": { en: "origin: where someone comes from", uk: "походження: звідки людина" },
  "goethe-preposition-von": { en: "from a person or place; of", uk: "від когось, з якогось місця" },
  "goethe-preposition-an": { en: "at, on the side of, e.g. at the station", uk: "біля, на (краю, стіні), напр. на вокзалі" },
  "goethe-preposition-in": { en: "inside; into", uk: "всередині; в, у" },
  "goethe-verb-nach": { en: "to a city or country; after", uk: "до міста чи країни; після" },
  "goethe-preposition-zu": { en: "to a person or place", uk: "до людини чи місця" },
  "goethe-preposition-bei": { en: "near; at someone's place", uk: "біля; у когось" },
  "goethe-preposition-um": { en: "at a clock time; around", uk: "о (годині); навколо" },
  // Verbs
  "goethe-verb-bitten": { en: "ask for something, request", uk: "просити про щось" },
  "goethe-verb-fragen": { en: "ask a question", uk: "запитувати" },
  "goethe-verb-anfangen": { en: "separable verb, everyday", uk: "відокремлюване дієслово, повсякденне" },
  "goethe-verb-beginnen": { en: "not separable, a bit more formal", uk: "невідокремлюване, трохи офіційніше" },
  "goethe-verb-aufhören": { en: "stop doing something", uk: "припиняти щось робити" },
  "goethe-verb-enden": { en: "come to an end", uk: "закінчуватися" },
  "goethe-verb-kennen": { en: "be familiar with a person or place", uk: "бути знайомим з людиною чи місцем" },
  "goethe-verb-wissen": { en: "know a fact", uk: "знати факт" },
  "goethe-verb-gefallen": { en: "the liked thing is the subject: it pleases me", uk: "річ, що подобається, є підметом" },
  "goethe-verb-mögen": { en: "the person who likes is the subject", uk: "той, хто любить, є підметом" },
  "goethe-verb-leben": { en: "be alive; live a life", uk: "бути живим; жити життя" },
  "goethe-verb-wohnen": { en: "reside, have your home somewhere", uk: "мешкати, проживати" },
  "goethe-verb-bezahlen": { en: "pay for something", uk: "оплачувати щось" },
  "goethe-verb-zahlen": { en: "short form, e.g. in a restaurant", uk: "коротка форма, напр. у ресторані" },
  "goethe-verb-legen": { en: "lay it flat", uk: "класти горизонтально" },
  "goethe-verb-stellen": { en: "stand it upright", uk: "ставити вертикально" },
  "goethe-verb-fahren": { en: "go by vehicle, drive", uk: "їхати транспортом" },
  "goethe-verb-reisen": { en: "go on a trip", uk: "подорожувати" },
  "goethe-verb-besichtigen": { en: "see a sight", uk: "оглядати пам'ятку" },
  "goethe-verb-besuchen": { en: "visit a person or place", uk: "відвідувати людину чи місце" },
  "goethe-verb-erzählen": { en: "tell a story, recount", uk: "розповідати" },
  "goethe-verb-sagen": { en: "say something", uk: "казати" },
  "goethe-verb-kriegen": { en: "colloquial", uk: "розмовне" },
  "goethe-verb-bekommen": { en: "standard word", uk: "звичайне слово" },
  "goethe-verb-bringen": { en: "bring or take something to someone", uk: "приносити, відносити" },
  "goethe-verb-dauern": { en: "how long something takes", uk: "тривати (про час)" },
  "goethe-verb-nehmen": { en: "take; have (food, drink)", uk: "брати; замовляти (їжу, напій)" },
  "goethe-verb-abfahren": { en: "by train, bus or car", uk: "поїздом, автобусом чи машиною" },
  "goethe-verb-arbeiten": { en: "do work, have a job", uk: "працювати (людина)" },
  "goethe-verb-gehen": { en: "go on foot; a device works", uk: "йти пішки; пристрій працює" },
};
