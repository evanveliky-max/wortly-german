// Shows a long list in small groups: the first ones at once, the rest right after, without holding up taps
// (each group is a transition, so a tap in between goes first). Used by the Word bank cards.
import { startTransition, useEffect, useState } from "react";

// The toolbar and the stats fill the first screen; four cards are below them at most.
const FIRST = 4;
const STEP = 10;

/** The part of `list` to draw now. Starts again when the component is mounted again; never takes shown items away. */
export function useGradualList<T>(list: T[]): T[] {
  const [limit, setLimit] = useState(FIRST);
  const waiting = limit < list.length;
  useEffect(() => {
    if (!waiting) return;
    // After the paint, so the group before it is on screen first.
    let timer = 0;
    const frame = requestAnimationFrame(() => {
      timer = window.setTimeout(() => startTransition(() => setLimit((shown) => shown + STEP)));
    });
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [waiting, limit]);
  return waiting ? list.slice(0, limit) : list;
}
