// First-run intro and guided tour: saved state and step definitions. Pure data and functions, unit tested.
// The key is not part of DATA_KEYS (like wortly-locale and wortly-fx-v1): restoring a backup must not replay the tour.
import { STORAGE_KEYS } from "@/lib/storage-keys";

export const TUTORIAL_KEY = STORAGE_KEYS.tutorial;
export const TUTORIAL_VERSION = 1;

export type TutorialStatus = "done" | "skipped";
export type TutorialState = { version: number; status: TutorialStatus; at: string };

type StorageLike = Pick<Storage, "getItem" | "setItem">;

export function readTutorialState(storage: StorageLike): TutorialState | null {
  try {
    const raw = storage.getItem(TUTORIAL_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<TutorialState>;
    if (
      typeof value?.version === "number" &&
      (value.status === "done" || value.status === "skipped")
    )
      return { version: value.version, status: value.status, at: String(value.at ?? "") };
    return null;
  } catch {
    return null;
  }
}

export function writeTutorialState(storage: StorageLike, status: TutorialStatus, now = new Date()) {
  const state: TutorialState = { version: TUTORIAL_VERSION, status, at: now.toISOString() };
  try {
    storage.setItem(TUTORIAL_KEY, JSON.stringify(state));
  } catch {
    /* Private mode or full storage: the intro may show again next time, nothing else breaks. */
  }
  return state;
}

/** What to show on load. Everyone without a saved state, new or existing user, gets the intro once. */
export function tutorialEntry(state: TutorialState | null): "intro" | "none" {
  return state && state.version >= TUTORIAL_VERSION ? "none" : "intro";
}

export type MascotPose =
  | "wave"
  | "talk"
  | "point"
  | "point-up"
  | "point-down"
  | "card"
  | "think"
  | "read"
  | "thumbs-up"
  | "celebrate"
  | "crouch"
  | "jump"
  | "sit"
  | "sit-look";

export type TourStep = {
  id: string;
  /** data-tour value of the element to highlight; none = centered bubble. */
  target?: string;
  /** Pose when no pointing pose fits (centered steps) and the pose used in the bubble side. */
  pose: MascotPose;
  title: string;
  text: string;
  /** What the app shows during this step. */
  before?: { tab?: "practice" | "bank"; mode?: "learn" | "smart" };
};

export const TOUR_STEPS: TourStep[] = [
  {
    id: "tabs",
    target: "tabs",
    pose: "talk",
    title: "Two places",
    text: "Practice to learn words and keep them fresh, Word bank to see everything.",
    before: { tab: "practice", mode: "learn" },
  },
  {
    id: "category",
    target: "category",
    pose: "point",
    title: "Pick a topic",
    text: "Choose a word group, like food or family, or keep All words.",
    before: { tab: "practice" },
  },
  {
    id: "sort",
    target: "mode-learn",
    pose: "point",
    title: "Sort new words",
    text: "Start here. I show you new words one by one. Swipe right to learn a word, swipe left to skip it.",
    before: { tab: "practice", mode: "learn" },
  },
  {
    id: "smart",
    target: "mode-smart",
    pose: "think",
    title: "Smart mix",
    text: "Practice the words you are learning. Words you get wrong come back more often.",
    before: { tab: "practice", mode: "smart" },
  },
  {
    id: "drills",
    target: "drills",
    pose: "point",
    title: "More drills",
    text: "Focused drills: meaning, recall, der/die/das and plurals, conjugation, past tense, separable verbs.",
    before: { tab: "practice", mode: "learn" },
  },
  {
    id: "session",
    target: "session-start",
    pose: "point",
    title: "In a session",
    text: "The bar shows your progress (I run along it!) and the flame counts perfect answers in a row. Tap X any time, your place is saved.",
    before: { tab: "practice", mode: "learn" },
  },
  {
    id: "refresh",
    target: "drills",
    pose: "think",
    title: "Refresh known",
    text: "Known words fade if you never see them. Refresh them now and then: it is first in More drills.",
    before: { tab: "practice", mode: "learn" },
  },
  {
    id: "bank",
    target: "bank-toolbar",
    pose: "read",
    title: "Word bank",
    text: "Every word with its meaning, example and audio. Search and filter by status, type or accuracy.",
    before: { tab: "bank" },
  },
  {
    id: "stats",
    target: "bank-stats",
    pose: "thumbs-up",
    title: "Your progress",
    text: "How many words are known or still learning, and your accuracy. View history shows past sessions.",
    before: { tab: "bank" },
  },
  {
    id: "word-card",
    target: "word-card",
    pose: "point",
    title: "Word cards",
    text: "Tap the speaker to hear a word, the status to move it, the pencil to edit it or add your own memory tip.",
    before: { tab: "bank" },
  },
  {
    id: "add-word",
    target: "add-word",
    pose: "point",
    title: "Add your own words",
    text: "Missing a word? Add it here. It joins your practice.",
    before: { tab: "bank" },
  },
  {
    id: "settings",
    target: "settings",
    pose: "point",
    title: "Settings",
    text: "Language, animations and backup. Your progress lives only in this browser, so download a backup now and then. You can replay this tour here too.",
    before: { tab: "practice", mode: "learn" },
  },
  {
    id: "finish",
    pose: "celebrate",
    title: "That's it!",
    text: "Ready? Let's sort your first words.",
    before: { tab: "practice", mode: "learn" },
  },
];

/** Every English string the tutorial shows, for the Ukrainian check. */
export const TUTORIAL_UI_STRINGS = [
  "Hallo! I'm Wursti.",
  "Wortly helps you learn the words for the Goethe A1 German exam with flash cards.",
  "About 700 words, and you can add your own. I remember which words you know and bring back the ones you miss.",
  "How it works",
  "Sort new words: choose what to learn.",
  "Practice them in short sessions.",
  "Refresh known words so they stick.",
  "Show me around",
  "Skip, I'll explore",
  "Next",
  "Back",
  "Skip tour",
  "Sort my first words",
  "Close",
  "Show tutorial",
  "Wortly tutorial",
  "Wursti, the Wortly mascot",
  ...TOUR_STEPS.flatMap((s) => [s.title, s.text]),
];
