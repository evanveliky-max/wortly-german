// Loads every Wursti pose once in the background. Without it the first use of a pose shows an empty frame while its
// image loads (25 to 95 ms on a slowed-down phone profile; his crouch lasts 80 ms). Starts when the browser is idle
// after the first screen and goes one by one, so it never delays what is on screen. The poses he jumps with come
// first. The Image objects are kept, so the browser keeps the pictures ready for the whole visit.
import { useEffect } from "react";
import { poseUrls } from "@/components/tutorial/TutorialMascot";

const kept: HTMLImageElement[] = [];

async function preload() {
  for (const url of poseUrls()) {
    const image = new Image();
    kept.push(image);
    image.src = url;
    try {
      await image.decode();
    } catch { /* A pose that cannot load now is loaded when it is shown, as before. */ }
  }
}

export function usePreloadPoses() {
  useEffect(() => {
    if (kept.length) return;
    // Safari (every iPhone browser) may lack requestIdleCallback.
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(() => void preload(), { timeout: 1000 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = window.setTimeout(() => void preload(), 200);
    return () => window.clearTimeout(timer);
  }, []);
}
