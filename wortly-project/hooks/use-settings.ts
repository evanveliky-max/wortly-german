// Display settings saved in localStorage: Animations (wortly-fx-v1) and Wursti jumps around (wortly-perch-v1),
// plus the html.fx-off class (moved verbatim from app/page.tsx).
import { useEffect, useState } from "react";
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
  return { animations, setAnimations, perchOn, setPerchOn };
}

export function useFxOffClass(animations: boolean) {
  useEffect(() => {
    document.documentElement.classList.toggle("fx-off", !animations);
  }, [animations]);
}
