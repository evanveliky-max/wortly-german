// Sort new words: the swipe hint on opening and the card deck you drag right or left; the card exit of Next and Skip.
// Moved verbatim from Home; each hook is called where its code was.
import { useEffect, useRef, useState, type RefObject } from "react";
import { flushSync } from "react-dom";
import type { Mode } from "@/app/types";
import { SWIPE_COMMIT_PX } from "@/app/config";

export function useSwipeDemo({ sessionOpen, mode, questionToken }: { sessionOpen: boolean; mode: Mode; questionToken: string | undefined }) {
  // When a Sort new words session opens, its top card nudges right and left once: a swipe hint.
  const [swipeDemoFor, setSwipeDemoFor] = useState<string | null>(null);
  useEffect(() => {
    setSwipeDemoFor(sessionOpen && mode === "learn" ? questionToken ?? null : null);
    // Only on opening; questionToken is read at that moment on purpose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionOpen, mode]);
  return { swipeDemoFor, setSwipeDemoFor };
}

export function useSwipeDeck({ exitingRef, animations, addLearningNow, skipNow }: { exitingRef: RefObject<boolean>; animations: boolean; addLearningNow: () => void; skipNow: () => void }) {
  // Sort new words: a deck of cards. Drag the top card right to add the word to learning,
  // left to skip it; the buttons fly the card the same way. The next card waits underneath
  // and grows into place as the top one moves (CSS var --p on .sort-deck, 0..1).
  // Vertical drags are left to the card's own scrolling.
  const swipeRef = useRef<{
    id: number; x: number; y: number; active: boolean; lastX: number; lastT: number; vx: number;
  } | null>(null);
  const deckOf = (card: HTMLElement) => card.closest<HTMLElement>(".sort-deck");
  const setSwipeOffset = (card: HTMLElement, dx: number) => {
    card.style.transform = `translateX(${dx}px) rotate(${dx / 22}deg)`;
    const strength = Math.min(1, Math.abs(dx) / SWIPE_COMMIT_PX);
    card.style.setProperty("--swipe-add", String(dx > 0 ? strength : 0));
    card.style.setProperty("--swipe-skip", String(dx < 0 ? strength : 0));
    deckOf(card)?.style.setProperty("--p", String(strength));
  };
  const resetSwipe = (card: HTMLElement) => {
    const deck = deckOf(card);
    deck?.classList.remove("dragging");
    card.style.transition = "transform .25s cubic-bezier(.2,.9,.3,1.2)";
    card.style.transform = "";
    card.style.setProperty("--swipe-add", "0");
    card.style.setProperty("--swipe-skip", "0");
    deck?.style.setProperty("--p", "0");
    window.setTimeout(() => {
      card.style.transition = "";
      card.classList.remove("swiping");
    }, 260);
  };
  const flyCard = (dir: "right" | "left", card?: HTMLElement | null) => {
    if (exitingRef.current) return;
    const act = dir === "right" ? addLearningNow : skipNow;
    card ??= document.querySelector<HTMLElement>(".session-window .sort-deck > .practice-card.swipeable");
    const deck = card ? deckOf(card) : null;
    if (!animations || !card || !deck) {
      act();
      return;
    }
    exitingRef.current = true;
    deck.classList.remove("dragging");
    card.classList.add("swiping", "flying");
    const sign = dir === "right" ? 1 : -1;
    card.style.transition = "transform .24s ease-in, opacity .24s ease-in";
    card.style.transform = `translateX(${sign * Math.max(window.innerWidth, 480)}px) rotate(${sign * 18}deg)`;
    card.style.opacity = "0";
    card.style.setProperty(dir === "right" ? "--swipe-add" : "--swipe-skip", "1");
    deck.style.setProperty("--p", "1");
    window.setTimeout(() => {
      exitingRef.current = false;
      // Swap the cards in this same frame: the old "next" card is already full size,
      // so the new top card appears exactly where it was.
      flushSync(act);
      deck.style.setProperty("--p", "0");
    }, 240);
  };
  const swipeHandlers = {
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      if (exitingRef.current || (e.pointerType === "mouse" && e.button !== 0)) return;
      swipeRef.current = {
        id: e.pointerId, x: e.clientX, y: e.clientY, active: false,
        lastX: e.clientX, lastT: e.timeStamp, vx: 0,
      };
    },
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      const s = swipeRef.current;
      if (!s || s.id !== e.pointerId) return;
      const card = e.currentTarget;
      const dx = e.clientX - s.x;
      const dy = e.clientY - s.y;
      if (!s.active) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
          swipeRef.current = null;
          return;
        }
        if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
        s.active = true;
        card.classList.add("swiping");
        card.style.transition = "";
        deckOf(card)?.classList.add("dragging");
        try {
          card.setPointerCapture(e.pointerId);
        } catch {}
      }
      const dt = e.timeStamp - s.lastT;
      if (dt > 0) s.vx = 0.7 * ((e.clientX - s.lastX) / dt) + 0.3 * s.vx;
      s.lastX = e.clientX;
      s.lastT = e.timeStamp;
      setSwipeOffset(card, dx);
    },
    onPointerUp: (e: React.PointerEvent<HTMLElement>) => {
      const s = swipeRef.current;
      if (!s || s.id !== e.pointerId) return;
      swipeRef.current = null;
      if (!s.active) return;
      const card = e.currentTarget;
      const dx = e.clientX - s.x;
      // A far drag, or a quick flick in one direction, counts as a swipe.
      const flick = Math.abs(s.vx) > 0.6 && Math.abs(dx) > 30 && Math.sign(s.vx) === Math.sign(dx);
      if (Math.abs(dx) >= SWIPE_COMMIT_PX || flick) flyCard(dx > 0 ? "right" : "left", card);
      else resetSwipe(card);
    },
    onPointerCancel: (e: React.PointerEvent<HTMLElement>) => {
      const s = swipeRef.current;
      if (!s || s.id !== e.pointerId) return;
      swipeRef.current = null;
      if (s.active) resetSwipe(e.currentTarget);
    },
  };
  return { flyCard, swipeHandlers };
}

// Old card slides away before the next one comes in (Next and Skip). Moved verbatim from app/page.tsx.
export function cardExit({ exitingRef, holdKeyboard, animations, sessionOpen }: { exitingRef: RefObject<boolean>; holdKeyboard: () => void; animations: boolean; sessionOpen: boolean }) {
  const withExit =
    <A extends unknown[]>(fn: (...a: A) => void) =>
    (...a: A) => {
      if (exitingRef.current) return;
      holdKeyboard();
      const card = animations && sessionOpen
        ? document.querySelector<HTMLElement>(".session-window .practice-card")
        : null;
      if (!card) {
        fn(...a);
        return;
      }
      exitingRef.current = true;
      card.classList.add("card-out");
      window.setTimeout(() => {
        exitingRef.current = false;
        fn(...a);
      }, 150);
    };
  return withExit;
}
