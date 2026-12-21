// First-run intro and guided tour: which one shows, and starting, stepping and closing the tour
// (components/tutorial, lib/tutorial.ts). Moved verbatim from Home.
import { useRef, useState, type Dispatch, type SetStateAction } from "react";
import type { Mode } from "@/app/types";
import { writeTutorialState, type TourStep } from "@/lib/tutorial";

/** Never shown over an open session. */
export function useTutorialState() {
  const [tutorial, setTutorial] = useState<"intro" | "tour" | null>(null);
  const tourReturn = useRef<{ tab: string; mode: Mode } | null>(null);
  return { tutorial, setTutorial, tourReturn };
}

export function useTourActions({ tourReturn, setTutorial, tab, setTab, mode, chooseMode }: { tourReturn: { current: { tab: string; mode: Mode } | null }; setTutorial: Dispatch<SetStateAction<"intro" | "tour" | null>>; tab: string; setTab: Dispatch<SetStateAction<string>>; mode: Mode; chooseMode: (m: Mode) => void }) {
  const startTour = () => {
    tourReturn.current = { tab, mode };
    setTutorial("tour");
  };
  const enterTourStep = (step: TourStep) => {
    if (step.before?.tab) setTab(step.before.tab);
    if (step.before?.mode && step.before.mode !== mode) chooseMode(step.before.mode);
  };
  const closeTour = (how: "skip" | "finish" | "sort") => {
    writeTutorialState(localStorage, how === "skip" ? "skipped" : "done");
    setTutorial(null);
    const back = tourReturn.current;
    tourReturn.current = null;
    if (how === "sort") {
      setTab("practice");
      if (mode !== "learn") chooseMode("learn");
    } else if (back) {
      setTab(back.tab);
      if (back.mode !== mode) chooseMode(back.mode);
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  };
  return { startTour, enterTourStep, closeTour };
}
