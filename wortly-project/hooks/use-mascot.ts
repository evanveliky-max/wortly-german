// Header mascot (Char) state: streak fire, hop counter, run timer (moved verbatim from app/page.tsx).
// See AGENTS.md "Mascot animation rules". The two effects are called in Home where they used to be.
import { useEffect, useState } from "react";

export function useMascotState() {
  const [streak, setStreak] = useState(0);
  const [streakBroke, setStreakBroke] = useState(false);
  const [cheer, setCheer] = useState(0);
  const [charRun, setCharRun] = useState(false);
  return { streak, setStreak, streakBroke, setStreakBroke, cheer, setCheer, charRun, setCharRun };
}

type Setter<T> = (value: T | ((previous: T) => T)) => void;

// Closing the session clears the streak and the hop counter.
export function useMascotReset(
  sessionOpen: boolean,
  setStreak: Setter<number>,
  setStreakBroke: Setter<boolean>,
  setCheer: Setter<number>,
) {
  useEffect(() => {
    if (sessionOpen) return;
    setStreak(0);
    setStreakBroke(false);
    setCheer(0);
  }, [sessionOpen]);
}

// Each answered word: the mascot runs for about 0.9 s.
export function useCharRun(sessionOpen: boolean, sessionCompleted: number, setCharRun: Setter<boolean>) {
  useEffect(() => {
    if (!sessionOpen) return;
    setCharRun(true);
    const t = window.setTimeout(() => setCharRun(false), 900);
    return () => window.clearTimeout(t);
  }, [sessionCompleted, sessionOpen]);
}
