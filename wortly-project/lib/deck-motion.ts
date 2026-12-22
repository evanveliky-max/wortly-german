// How the Sort deck moves: the copy of a card that flies away, and the cards under it stepping up.
// Only transform and opacity, through element.animate(). See SMOOTH_PLAN.md, steps D2 to D4.
export const CARD_FLY_MS = 240;
export const CARD_FLY_MIN_MS = 140;

/** Rest place of the cards under the top one; p (0..1) is how far the top card has been dragged away. */
const nextTransform = (p: number) => `translateY(${11 * (1 - p)}px) scale(${0.95 + 0.05 * p})`;
const thirdTransform = (p: number) => `translateY(${22 - 11 * p}px) scale(${0.9 + 0.05 * p})`;

/** A flick flies on at the finger's speed; a slow release or a button takes the full time. */
export function flyTime(distance: number, speed: number): number {
  if (speed <= 0) return CARD_FLY_MS;
  return Math.round(Math.min(CARD_FLY_MS, Math.max(CARD_FLY_MIN_MS, distance / speed)));
}

/** The elements that move while a card is dragged, looked up once per drag. */
export type DeckParts = { card: HTMLElement; deck: HTMLElement; add: HTMLElement | null; skip: HTMLElement | null; next: HTMLElement | null; third: HTMLElement | null };

export function deckParts(card: HTMLElement): DeckParts | null {
  const deck = card.closest<HTMLElement>(".sort-deck");
  if (!deck) return null;
  const find = (root: HTMLElement, selector: string) => root.querySelector<HTMLElement>(selector);
  return { card, deck, add: find(card, ".swipe-tag-add"), skip: find(card, ".swipe-tag-skip"), next: find(deck, ".deck-next"), third: find(deck, ".deck-third") };
}

/** Place the cards for a drag of dx px; p is 1 when letting go would sort the word. */
export function placeDeck({ card, add, skip, next, third }: DeckParts, dx: number, p: number) {
  card.style.transform = `translateX(${dx}px) rotate(${dx / 22}deg)`;
  if (add) add.style.opacity = String(dx > 0 ? p : 0);
  if (skip) skip.style.opacity = String(dx < 0 ? p : 0);
  if (next) next.style.transform = nextTransform(p);
  if (third) third.style.transform = thirdTransform(p);
}

/** Back to the rest places in the stylesheet. */
export function clearDeck({ card, add, skip, next, third }: DeckParts) {
  for (const el of [card, next, third]) if (el) el.style.transform = "";
  for (const el of [add, skip]) if (el) el.style.opacity = "";
}

/** Put a copy of the card on a layer over the session window. The layer comes last in the DOM, so the first
 *  .practice-card stays the live one. */
export function copyCard(parts: DeckParts, dir: "right" | "left"): { layer: HTMLElement; copy: HTMLElement } | null {
  const { card } = parts;
  const root = card.closest<HTMLElement>(".session-window");
  if (!root) return null;
  const at = card.offsetParent!.getBoundingClientRect();
  const box = root.getBoundingClientRect();
  const layer = document.createElement("div");
  layer.className = "sort-deck deck-fly";
  layer.setAttribute("aria-hidden", "true");
  const copy = card.cloneNode(true) as HTMLElement;
  copy.className = "practice-card deck-copy";
  copy.inert = true;
  copy.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
  const tag = copy.querySelector<HTMLElement>(dir === "right" ? ".swipe-tag-add" : ".swipe-tag-skip");
  if (tag) tag.style.opacity = "1";
  Object.assign(copy.style, {
    left: `${at.left - box.left + card.offsetLeft}px`,
    top: `${at.top - box.top + card.offsetTop}px`,
    width: `${card.offsetWidth}px`,
    height: `${card.offsetHeight}px`,
  });
  layer.append(copy);
  const scrolled = card.scrollTop;
  root.append(layer);
  copy.scrollTop = scrolled;
  return { layer, copy };
}

/** Fly the copy off the screen, then remove it. */
export function flyCopy({ layer, copy }: { layer: HTMLElement; copy: HTMLElement }, dir: "right" | "left", dx: number, speed: number) {
  const sign = dir === "right" ? 1 : -1;
  const far = Math.max(window.innerWidth, 480);
  const flight = copy.animate(
    [
      { transform: `translateX(${dx}px) rotate(${dx / 22}deg)`, opacity: 1 },
      { transform: `translateX(${sign * far}px) rotate(${sign * 18}deg)`, opacity: 0 },
    ],
    { duration: flyTime(far - Math.abs(dx), speed), easing: speed > 0 ? "linear" : "ease-in", fill: "forwards" },
  );
  const done = () => layer.remove();
  flight.onfinish = done;
  flight.oncancel = done;
}

/** After the words moved up one place: every card starts where the card before it was and steps up. */
export function stepUp(deck: HTMLElement, height: number, p: number) {
  const timing = { duration: CARD_FLY_MS, easing: "cubic-bezier(.2,.8,.2,1)" };
  const scale = 0.95 + 0.05 * p;
  // The top card scales around 120% of its height, the cards under it around 100%: the last part evens that out.
  const shift = 11 * (1 - p) - (1 - scale) * 0.2 * height;
  deck.querySelector<HTMLElement>(".practice-card.swipeable")?.animate([{ transform: `translateY(${shift}px) scale(${scale})` }, { transform: "none" }], timing);
  deck.querySelector<HTMLElement>(".deck-next")?.animate([{ transform: thirdTransform(p) }, { transform: nextTransform(0) }], timing);
}
