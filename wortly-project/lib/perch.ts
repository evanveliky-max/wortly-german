// Wursti perch: outside a session he jumps onto the element the user just tapped and sits on its top edge.
// Pure geometry and rules, unit tested. The DOM side is components/perch/Perch.tsx. Plan: PERCH_PLAN.md.

/** Rendered mascot size in px (1x of the 48x48 pose canvas, so pixels stay even). */
export const PERCH_SIZE = 48;
/** Canvas row of the seat line: the element's top edge goes here (see the sit poses in tools/gen-wursti-poses.py). */
export const PERCH_SEAT_ROW = 39;
/** Canvas column of his body's centre (sprite column 15 + 7 px canvas offset). */
export const PERCH_CENTER_COL = 22;
/** How far his body (with the hat) reaches above the edge, and half his width with the hands. */
export const PERCH_BODY_UP = 29;
export const PERCH_BODY_HALF = 13;
/** Elements narrower than this are not perches. */
export const PERCH_MIN_WIDTH = 24;

/** Elements Wursti can sit on (the closest one to the tapped node). */
export const PERCH_SELECTOR =
  'button, a[href], input:not([type=hidden]), select, textarea, [role=tab], [role=combobox], [role=button], [data-perch]';
/** Places where he never goes: inside a session, the tutorial, dialogs, menus, toasts, and himself. */
export const PERCH_EXCLUDE =
  '.session-window, .tut-intro, .tut-tour, [role=dialog], [role=alertdialog], [role=menu], [role=listbox], [data-sonner-toaster], .perch-layer';

export type Box = { left: number; top: number; right: number; bottom: number; width: number; height: number };
export type Side = "right" | "middle" | "left";
export type Point = { x: number; y: number };

/** Seat x (screen px) for a side of the element, kept on the element and (with clamp) inside the viewport. */
export function seatX(rect: Box, side: Side, viewportWidth: number, clamp = true): number {
  const inset = 8 + PERCH_BODY_HALF;
  let x =
    rect.width < 2 * inset + 8 || side === "middle"
      ? rect.left + rect.width / 2
      : side === "right"
        ? rect.right - inset
        : rect.left + inset;
  // the 48 px box must stay inside the viewport (no sideways scroll, no cut-off hat)
  const min = PERCH_CENTER_COL + 2;
  const max = viewportWidth - (PERCH_SIZE - PERCH_CENTER_COL) - 2;
  if (clamp && max > min) x = Math.min(max, Math.max(min, x));
  return Math.round(x);
}

/** Top-left of the 48 px mascot box so the seat line sits on the edge at seat x. */
export function boxFor(seat: Point): Point {
  return { x: Math.round(seat.x - PERCH_CENTER_COL), y: Math.round(seat.y - PERCH_SEAT_ROW) };
}

/** Sides to try, best first: right end, middle, left end (one when the element is narrow). */
export function sidesFor(rect: Box): Side[] {
  return rect.width < 2 * (8 + PERCH_BODY_HALF) + 8 ? ["middle"] : ["right", "middle", "left"];
}

/** Points (screen px) covered by his body above the edge, following his outline (hands and lederhosen are wide,
 *  the hat is narrow); all must be free for a spot to be usable. */
const PROBE_ROWS: [number, number[]][] = [
  [-4, [-11, -4, 4, 11]],
  [-12, [-9, -3, 3, 9]],
  [-20, [-8, 0, 8]],
  [-27, [-3, 3]],
];
export function bodyProbes(seat: Point): Point[] {
  return PROBE_ROWS.flatMap(([dy, xs]) => xs.map((dx) => ({ x: seat.x + dx, y: seat.y + dy })));
}

/** Arc of a jump from a to b (screen px): keyframe offsets relative to b, and the duration in ms. */
export function jumpArc(from: Point, to: Point, steps = 10): { points: Point[]; duration: number; height: number } {
  const dx = from.x - to.x;
  const dy = from.y - to.y;
  const dist = Math.hypot(dx, dy);
  const height = Math.round(Math.min(60, 18 + dist * 0.15));
  const duration = Math.round(Math.min(420, 320 + dist * 0.25));
  const points: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    // straight line from a to b, lifted by a parabola (highest in the middle)
    const lift = 4 * t * (1 - t) * height;
    points.push({ x: Math.round(dx * (1 - t)) || 0, y: Math.round(dy * (1 - t) - lift) || 0 });
  }
  return { points, duration, height };
}

/** True when the seat point is inside every clipping box (scrolling strips) and the viewport. */
export function seatVisible(seat: Point, clips: Box[], viewport: { width: number; height: number }): boolean {
  if (seat.x < 0 || seat.x > viewport.width) return false;
  return clips.every((c) => seat.x >= c.left && seat.x <= c.right && seat.y >= c.top - 1 && seat.y <= c.bottom + 1);
}

/** Is a box (screen px) on screen at all? Used to decide between a jump and a drop-in. */
export function onScreen(p: Point, viewport: { width: number; height: number }): boolean {
  return p.x > -PERCH_SIZE && p.y > -PERCH_SIZE && p.x < viewport.width && p.y < viewport.height;
}
