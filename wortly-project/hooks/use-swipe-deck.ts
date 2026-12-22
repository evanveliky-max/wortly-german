// Sort new words: the swipe hint on opening and the card deck you drag right or left; the card exit of Next and Skip.
// Moved verbatim from Home; each hook is called where its code was.
import { useEffect, useRef, useState, type RefObject } from "react";
import { flushSync } from "react-dom";
import type { Mode } from "@/app/types";
import { SWIPE_COMMIT_PX } from "@/app/config";
import { clearDeck, copyCard, deckParts, flyCopy, placeDeck, stepUp, type DeckParts } from "@/lib/deck-motion";

const DOUBLE_TAP_MS = 120;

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
  // left to skip it; the buttons fly the card the same way. What flies away is a copy: the next word
  // is the live card at once (lib/deck-motion.ts). Vertical drags are left to the card's own scrolling.
  const swipeRef = useRef<{
    id: number; x: number; y: number; active: boolean; lastX: number; lastT: number; vx: number; parts: DeckParts | null; frame: number;
  } | null>(null);
  const strength = (dx: number) => Math.min(1, Math.abs(dx) / SWIPE_COMMIT_PX);
  const resetSwipe = (card: HTMLElement, parts: DeckParts | null) => {
    parts?.deck.classList.remove("dragging");
    card.style.transition = "transform .18s cubic-bezier(.2,.9,.3,1.2)";
    if (parts) clearDeck(parts);
    window.setTimeout(() => {
      if (swipeRef.current?.active) return; // picked up again
      card.style.transition = "";
      card.classList.remove("swiping");
    }, 190);
  };
  const flyCard = (dir: "right" | "left", card?: HTMLElement | null, dx = 0, speed = 0) => {
    if (exitingRef.current) return;
    const act = dir === "right" ? addLearningNow : skipNow;
    card ??= document.querySelector<HTMLElement>(".session-window .sort-deck > .practice-card.swipeable");
    const parts = card ? deckParts(card) : null;
    const flying = animations && parts ? copyCard(parts, dir) : null;
    if (!parts || !flying) {
      act();
      return;
    }
    if (!dx) {
      // A button: a short lock, so that a double tap does not sort two words. A swipe needs none.
      exitingRef.current = true;
      window.setTimeout(() => (exitingRef.current = false), DOUBLE_TAP_MS);
    }
    const height = parts.card.offsetHeight;
    parts.deck.classList.remove("dragging");
    flushSync(act);
    flyCopy(flying, dir, dx, speed);
    if (parts.deck.isConnected) stepUp(parts.deck, height, strength(dx));
    // Last card: the break or end screen is there now. The layer catches a second tap meant for this card.
    else flying.layer.classList.add("catch-taps");
  };
  const swipeHandlers = {
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      swipeRef.current = {
        id: e.pointerId, x: e.clientX, y: e.clientY, active: false,
        lastX: e.clientX, lastT: e.timeStamp, vx: 0, parts: null, frame: 0,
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
        s.parts = deckParts(card);
        s.parts?.deck.classList.add("dragging");
        // A card still stepping up must follow the finger: a running animation would win over the drag.
        for (const el of [card, s.parts?.next]) el?.getAnimations().forEach((a) => a.cancel());
        try {
          card.setPointerCapture(e.pointerId);
        } catch {}
      }
      const dt = e.timeStamp - s.lastT;
      if (dt > 0) s.vx = 0.7 * ((e.clientX - s.lastX) / dt) + 0.3 * s.vx;
      s.lastX = e.clientX;
      s.lastT = e.timeStamp;
      // At most one move per frame, to the newest finger position.
      s.frame ||= requestAnimationFrame(() => {
        s.frame = 0;
        const now = s.lastX - s.x;
        if (s.parts) placeDeck(s.parts, now, strength(now));
      });
    },
    onPointerUp: (e: React.PointerEvent<HTMLElement>) => {
      const s = swipeRef.current;
      if (!s || s.id !== e.pointerId) return;
      swipeRef.current = null;
      cancelAnimationFrame(s.frame);
      if (!s.active) return;
      const card = e.currentTarget;
      const dx = e.clientX - s.x;
      // A far drag, or a quick flick in one direction, counts as a swipe.
      const flick = Math.abs(s.vx) > 0.6 && Math.abs(dx) > 30 && Math.sign(s.vx) === Math.sign(dx);
      if (Math.abs(dx) >= SWIPE_COMMIT_PX || flick) {
        // Fly on at the finger's speed, unless it moved back at the end.
        flyCard(dx > 0 ? "right" : "left", card, dx, Math.sign(s.vx) === Math.sign(dx) ? Math.abs(s.vx) : 0);
        if (card.isConnected) resetSwipe(card, s.parts);
      } else resetSwipe(card, s.parts);
    },
    onPointerCancel: (e: React.PointerEvent<HTMLElement>) => {
      const s = swipeRef.current;
      if (!s || s.id !== e.pointerId) return;
      swipeRef.current = null;
      cancelAnimationFrame(s.frame);
      if (s.active) resetSwipe(e.currentTarget, s.parts);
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
