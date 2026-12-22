// Settings saved in localStorage: Animations (wortly-fx-v1), Wursti jumps around (wortly-perch-v1) and
// Correct answers before Known (wortly-known-after-v1), plus the html.fx-off class (moved verbatim from app/page.tsx).
import { useEffect, useState } from "react";
import { clampKnownAfter } from "@/lib/mastery";
import { STORAGE_KEYS } from "@/lib/storage-keys";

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
  return { animations, setAnimations, perchOn, setPerchOn, knownAfter, setKnownAfter };
}

export function useFxOffClass(animations: boolean) {
  useEffect(() => {
    document.documentElement.classList.toggle("fx-off", !animations);
  }, [animations]);
}
