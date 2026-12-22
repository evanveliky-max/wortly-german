// Speaks German words with the browser's speech synthesis (moved from app/page.tsx).
import { VocabWord } from "@/app/word-data";
import { label, hasPlural } from "@/lib/words";

export function playGerman(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "de-DE";
  u.rate = 0.82;
  window.speechSynthesis.speak(u);
}
export function playWord(w: VocabWord) {
  playGerman(label(w));
}
export function playPlural(w: VocabWord) {
  if (!hasPlural(w)) return;
  playGerman(w.plural!.replace(/\s*\/\s*/g, ", "));
}
