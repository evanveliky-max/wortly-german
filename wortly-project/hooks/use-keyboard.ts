// Keyboard and focus in the practice session (moved verbatim from app/page.tsx; iOS-sensitive, see AGENTS.md
// "Keyboard holding"). Each hook is called in Home at the place where its effect used to be, so effects keep their order.
import { useEffect, useRef, type RefObject } from "react";
import type { VocabWord } from "@/app/word-data";
import type { Mode } from "@/app/types";
import { AUTO_KEYBOARD, TEXT_MODES } from "@/app/config";

type ProxyRef = RefObject<HTMLInputElement | null>;

export function useKeyboardHold(question: VocabWord | undefined, resolved: Mode) {
  const proxyRef = useRef<HTMLInputElement>(null);
  // iPhone only opens the keyboard from a tap. Focusing this hidden field inside the tap keeps the
  // keyboard up while the real field mounts, so the answer field can be focused without another tap.
  const holdKeyboard = () => {
    if (!AUTO_KEYBOARD || !question || !TEXT_MODES.includes(resolved)) return;
    proxyRef.current?.focus({ preventScroll: true });
  };
  // Tapping an article / helping-verb / speaker button must not close the keyboard: keep focus in the field.
  const ANSWER_BUTTONS =
    ".article-picker button, .past-helper button, .speak-in-word, .plural-speech-button, .conjugation-speech-button";
  const keepFocusDown = (e: React.MouseEvent) => {
    if (AUTO_KEYBOARD && (e.target as HTMLElement).closest(ANSWER_BUTTONS)) e.preventDefault();
  };
  const keepFieldFocus = (e: React.MouseEvent) => {
    if (!AUTO_KEYBOARD || !(e.target as HTMLElement).closest(ANSWER_BUTTONS)) return;
    const fields = Array.from(
      document.querySelectorAll<HTMLInputElement>(
        ".session-window .practice-card input:not([type=checkbox]):not([disabled])",
      ),
    );
    (fields.find((f) => !f.value) || fields[0])?.focus({ preventScroll: true });
  };
  return { proxyRef, holdKeyboard, keepFocusDown, keepFieldFocus };
}

export function useBlurOnResult(checked: boolean, result: unknown, proxyRef: ProxyRef) {
  // Result shown: let the keyboard go. Next brings it back (holdKeyboard in the tap).
  useEffect(() => {
    if (!checked || !result) return;
    proxyRef.current?.blur();
    (document.activeElement as HTMLElement | null)?.blur?.();
  }, [checked, result]);
}

export function useAnswerFieldAttributes(sessionOpen: boolean) {
  // Ask the browser not to offer passwords/cards/addresses above the keyboard on answer fields.
  useEffect(() => {
    if (!sessionOpen) return;
    document.querySelectorAll<HTMLInputElement>(".session-window input, .kbd-proxy").forEach((el) => {
      el.setAttribute("autocomplete", "off");
      el.setAttribute("autocorrect", "off");
      el.setAttribute("autocapitalize", "off");
      el.setAttribute("data-lpignore", "true");
      el.setAttribute("data-1p-ignore", "true");
      el.setAttribute("data-form-type", "other");
      if (!el.name) el.name = "wortly-answer";
    });
  });
}

export function useFocusQuestionField(sessionOpen: boolean, question: VocabWord | undefined, resolved: Mode, proxyRef: ProxyRef) {
  useEffect(() => {
    if (!sessionOpen || !question) return;
    const id = requestAnimationFrame(() => {
      const field = document.querySelector<HTMLElement>(
        ".session-window .practice-card input:not([type=checkbox]):not([disabled])",
      );
      field?.focus({ preventScroll: true });
      // A card without a text field (tap-only drills) lets the keyboard go.
      if (!field && document.activeElement === proxyRef.current) proxyRef.current?.blur();
      document.querySelector(".session-footer")?.scrollIntoView({ block: "nearest" });
    });
    return () => cancelAnimationFrame(id);
  }, [sessionOpen, question?.id, resolved]);
}

export function useBlurOnClose(sessionOpen: boolean, proxyRef: ProxyRef) {
  useEffect(() => {
    if (!sessionOpen) proxyRef.current?.blur();
  }, [sessionOpen]);
}

export function useRoundBreakFocus(sessionOpen: boolean, roundBreak: boolean, question: VocabWord | undefined, proxyRef: ProxyRef) {
  // The break screen has no field: after Next round, put the cursor back in the card's first field.
  useEffect(() => {
    if (!sessionOpen || roundBreak || !question) return;
    const id = requestAnimationFrame(() => {
      if (document.activeElement !== proxyRef.current) return;
      document
        .querySelector<HTMLElement>(".session-window .practice-card input:not([type=checkbox]):not([disabled])")
        ?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(id);
  }, [roundBreak]); // eslint-disable-line react-hooks/exhaustive-deps
  // The break screen has nothing to type: let the keyboard go.
  useEffect(() => {
    if (!roundBreak) return;
    proxyRef.current?.blur();
    (document.activeElement as HTMLElement | null)?.blur?.();
  }, [roundBreak]);
}

export function useBlurOnComplete(showComplete: boolean, proxyRef: ProxyRef) {
  // Nothing to type on the complete screen: let the keyboard go.
  useEffect(() => {
    if (!showComplete) return;
    const active = document.activeElement as HTMLElement | null;
    if (active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA" || active.classList.contains("kbd-proxy")))
      active.blur();
    proxyRef.current?.blur();
  }, [showComplete]);
}
