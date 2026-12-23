// Settings saved in localStorage: Animations (wortly-fx-v1), Wursti jumps around (wortly-perch-v1),
// the two numbers for the stats offers, Correct answers before Known (wortly-known-after-v1) and Mistakes before
// Needs practice (wortly-practice-after-v1), plus the html.fx-off class (moved verbatim from app/page.tsx).
import { useEffect, useState } from "react";
import { clampKnownAfter, clampPracticeAfter } from "@/lib/mastery";
import { STORAGE_KEYS } from "@/lib/storage-keys";

const save = (key: string, value: string) => {
  try { localStorage.setItem(key, value); } catch { /* The setting still holds until the page closes. */ }
};

export function useDisplaySettings() {
  const [animations, setAnimations] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.fx);
      if (saved === "off") return false;
      if (saved === "on") return true;
      return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch {
      return true;
    }
  });
  // Separate switch for Wursti jumping around the page (Animations off still hides him too).
  const [perchOn, setPerchOn] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.perch) !== "off";
    } catch {
      return true;
    }
  });
  const [knownAfter, setKnownAfter] = useState<number>(() => {
    try {
      return clampKnownAfter(localStorage.getItem(STORAGE_KEYS.knownAfter));
    } catch {
      return clampKnownAfter(null);
    }
  });
  const [practiceAfter, setPracticeAfter] = useState<number>(() => {
    try {
      return clampPracticeAfter(localStorage.getItem(STORAGE_KEYS.practiceAfter));
    } catch {
      return clampPracticeAfter(null);
    }
  });
  // Each change is saved at once; the quick menu and the Settings page both use these.
  const changeAnimations = (on: boolean) => {
    setAnimations(on);
    save(STORAGE_KEYS.fx, on ? "on" : "off");
  };
  const changePerchOn = (on: boolean) => {
    setPerchOn(on);
    save(STORAGE_KEYS.perch, on ? "on" : "off");
  };
  const changeKnownAfter = (next: number) => {
    const value = clampKnownAfter(next);
    setKnownAfter(value);
    save(STORAGE_KEYS.knownAfter, String(value));
  };
  const changePracticeAfter = (next: number) => {
    const value = clampPracticeAfter(next);
    setPracticeAfter(value);
    save(STORAGE_KEYS.practiceAfter, String(value));
  };
  return { animations, changeAnimations, perchOn, changePerchOn, knownAfter, changeKnownAfter, practiceAfter, changePracticeAfter };
}

export function useFxOffClass(animations: boolean) {
  useEffect(() => {
    document.documentElement.classList.toggle("fx-off", !animations);
  }, [animations]);
}
