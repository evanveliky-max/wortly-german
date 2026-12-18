import * as React from "react";
import { createPortal } from "react-dom";
import { TutorialMascot } from "@/components/tutorial/TutorialMascot";
import type { MascotPose } from "@/lib/tutorial";
import {
  PERCH_EXCLUDE,
  PERCH_MIN_WIDTH,
  PERCH_SELECTOR,
  bodyProbes,
  boxFor,
  jumpArc,
  onScreen,
  seatVisible,
  seatX,
  sidesFor,
  type Box,
  type Point,
  type Side,
} from "@/lib/perch";

// Wursti perch (PERCH_PLAN.md, CSS block v22). Outside a session he jumps onto the element the user just tapped
// (or moved keyboard focus to) and sits on its top edge, then is still. Every movement answers a tap.
// Position and visibility are written straight to the DOM (no React render per scroll or layout change);
// React only renders the pose.

const KEYBOARD_KEYS = new Set(["Tab", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"]);
const CROUCH_MS = 80;
const LAND_MS = 90;
const DROP_MS = 220;
const DROP_PX = 40;

type State = {
  target: Element | null;
  side: Side;
  fixed: boolean;
  timers: number[];
  anim: Animation | null;
  lastAt: number;
  lastKey: number;
  down: { t: Element; at: number } | null;
  shown: boolean;
};

function viewport() {
  return { width: document.documentElement.clientWidth, height: window.innerHeight };
}

/** The closest element Wursti may sit on, or null. */
export function perchTarget(node: EventTarget | null): Element | null {
  if (!(node instanceof Element)) return null;
  const t = node.closest(PERCH_SELECTOR);
  if (!t || t.closest(PERCH_EXCLUDE)) return null;
  if (t.getBoundingClientRect().width < PERCH_MIN_WIDTH) return null;
  return t;
}

/** Does the element (or an ancestor) stay put while the page scrolls (sticky header, fixed bars)? */
function pinned(el: Element): boolean {
  for (let e: Element | null = el; e && e !== document.body; e = e.parentElement) {
    const p = getComputedStyle(e).position;
    if (p === "fixed" || p === "sticky") return true;
  }
  return false;
}

/** Boxes of the ancestors that clip their content (for example the sideways mode strip on phones). */
function clipBoxes(el: Element): Box[] {
  const out: Box[] = [];
  for (let e = el.parentElement; e && e !== document.body && e !== document.documentElement; e = e.parentElement) {
    const cs = getComputedStyle(e);
    if (cs.overflowX !== "visible" || cs.overflowY !== "visible") out.push(e.getBoundingClientRect());
  }
  return out;
}

/** Is this screen point free for his body? It may cover empty background and padding (also of other buttons),
 *  never text, icons, pictures, input fields or a pinned bar, and never leave the screen. */
function isFree(p: Point, target: Element): boolean {
  const vp = viewport();
  if (p.x < 0 || p.y < 0 || p.x >= vp.width || p.y >= vp.height) return false;
  const el = document.elementFromPoint(p.x, p.y);
  if (!el || el === target || target.contains(el)) return false;
  if (el === document.documentElement || el === document.body) return true;
  if (el.closest("img, svg, canvas, video, [role=img], input, textarea, select")) return false;
  // a pinned bar (the sticky header on phones) would hide him
  if (!pinned(target) && pinned(el)) return false;
  for (const node of Array.from(el.childNodes)) {
    if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    for (const r of Array.from(range.getClientRects()))
      if (p.x >= r.left - 1 && p.x <= r.right + 1 && p.y >= r.top - 1 && p.y <= r.bottom + 1) return false;
  }
  return true;
}

/** First side of the element where his body covers nothing, or null. */
function freeSide(t: Element): Side | null {
  const r = t.getBoundingClientRect();
  const vw = viewport().width;
  for (const side of sidesFor(r)) {
    const seat = { x: seatX(r, side, vw), y: r.top };
    if (bodyProbes(seat).every((p) => isFree(p, t))) return side;
  }
  return null;
}

export function Perch({ active, home = "[data-perch-home]" }: { active: boolean; home?: string }) {
  const [pose, setPose] = React.useState<MascotPose>("sit");
  const [kick, setKick] = React.useState(0);
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const moverRef = React.useRef<HTMLDivElement>(null);
  const st = React.useRef<State>({
    target: null,
    side: "right",
    fixed: false,
    timers: [],
    anim: null,
    lastAt: -Infinity,
    lastKey: -Infinity,
    down: null,
    shown: false,
  }).current;

  React.useLayoutEffect(() => {
    if (!active) return;
    const wrap = wrapRef.current;
    const mover = moverRef.current;
    if (!wrap || !mover) return;

    const clearMotion = () => {
      st.timers.forEach((t) => window.clearTimeout(t));
      st.timers = [];
      st.anim?.cancel();
      st.anim = null;
    };
    const later = (ms: number, fn: () => void) => st.timers.push(window.setTimeout(fn, ms));
    const hide = () => {
      st.shown = false;
      wrap.style.display = "none";
    };
    const restPose = () => (st.target?.matches("input, textarea") ? "sit-look" : "sit");

    /** Seat point (screen px) on the current target, or null when he cannot be there now. */
    const measure = (): Point | null => {
      const t = st.target;
      if (!t || !t.isConnected) return null;
      const r = t.getBoundingClientRect();
      if (r.width < PERCH_MIN_WIDTH || r.height === 0) return null;
      const vp = viewport();
      // visibility uses the true seat; the one he sits on is kept inside the screen
      if (!seatVisible({ x: seatX(r, st.side, vp.width, false), y: r.top }, clipBoxes(t), vp)) return null;
      return { x: seatX(r, st.side, vp.width), y: r.top };
    };
    const place = (seat: Point) => {
      const b = boxFor(seat);
      const x = st.fixed ? b.x : b.x + window.scrollX;
      const y = st.fixed ? b.y : b.y + window.scrollY;
      wrap.style.position = st.fixed ? "fixed" : "absolute";
      wrap.style.zIndex = st.fixed ? "21" : "";
      wrap.style.transform = `translate(${x}px, ${y}px)`;
      wrap.style.display = "";
      st.shown = true;
    };
    const useTarget = (t: Element, side: Side) => {
      st.target = t;
      st.side = side;
      st.fixed = pinned(t);
    };
    /** Lost the target (removed, hidden by a tab switch): go home without a jump, or hide. */
    const fallBack = () => {
      const h = Array.from(document.querySelectorAll(home)).find((e) => e.getBoundingClientRect().width > 0);
      const side = h && h !== st.target ? freeSide(h) : null;
      if (h && side) {
        useTarget(h, side);
        const seat = measure();
        if (seat) {
          clearMotion();
          place(seat);
          // right after a tap (a tab switch removed his element) he drops in; otherwise he just sits there
          if (performance.now() - st.lastAt < 1500) return dropIn();
          setPose(restPose());
          setKick(0);
          return;
        }
      }
      hide();
    };
    const remeasure = () => {
      const seat = measure();
      const t = st.target;
      if (seat) place(seat);
      else if (!t || !t.isConnected || t.getBoundingClientRect().width === 0) fallBack(); // gone or hidden
      else hide(); // only scrolled out of a strip: back when it scrolls in again
    };
    let raf = 0;
    const schedule = () => {
      if (!raf)
        raf = requestAnimationFrame(() => {
          raf = 0;
          remeasure();
        });
    };

    const kickAgain = () => {
      setPose(restPose());
      setKick((k) => k + 1);
    };
    const land = () => {
      setPose("crouch");
      later(LAND_MS, kickAgain);
    };
    function dropIn() {
      clearMotion();
      setPose("jump");
      st.anim = mover!.animate([{ transform: `translate(0px, ${-DROP_PX}px)` }, { transform: "none" }], {
        duration: DROP_MS,
        easing: "ease-in",
      });
      st.anim.onfinish = () => (st.anim = null);
      later(DROP_MS, land);
    }
    const jump = (t: Element) => {
      if (t === st.target && st.shown && !st.anim) return kickAgain();
      const side = freeSide(t);
      if (!side) return; // no free spot: he stays where he is
      const vp = viewport();
      const midAir = !!st.anim;
      let from: Point | null = null;
      if (st.shown) {
        const r = mover.getBoundingClientRect();
        if (onScreen({ x: r.left, y: r.top }, vp)) from = { x: r.left, y: r.top };
      }
      clearMotion();
      useTarget(t, side);
      const seat = measure();
      if (!seat) return hide();
      place(seat);
      const to = boxFor(seat);
      if (!from) return dropIn(); // old spot off screen (or hidden): drop onto the element from just above
      const arc = jumpArc(from, to);
      const crouch = midAir ? 0 : CROUCH_MS;
      const total = crouch + arc.duration;
      const start = `translate(${arc.points[0].x}px, ${arc.points[0].y}px)`;
      const frames: Keyframe[] = [{ transform: start, offset: 0 }];
      if (crouch) frames.push({ transform: start, offset: crouch / total });
      arc.points.slice(1).forEach((p, i) =>
        frames.push({
          transform: `translate(${p.x}px, ${p.y}px)`,
          offset: (crouch + ((i + 1) / (arc.points.length - 1)) * arc.duration) / total,
        }),
      );
      setPose(crouch ? "crouch" : "jump");
      st.anim = mover.animate(frames, { duration: total, easing: "linear" });
      st.anim.onfinish = () => (st.anim = null);
      if (crouch) later(crouch, () => setPose("jump"));
      later(total, land);
    };

    const activate = (t: Element | null, at?: Point) => {
      if (!t) return;
      const now = performance.now();
      if (t === st.target && now - st.lastAt < 450) return; // focus and click of the same tap
      st.lastAt = now;
      // measure after the app has handled the tap (selection styles, tab switch)
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          if (!wrapRef.current) return;
          // the app may have drawn the tapped control anew (tab switch): take the one now under the finger
          const now = t.isConnected ? t : at ? perchTarget(document.elementFromPoint(at.x, at.y)) : null;
          if (now) jump(now);
        }),
      );
    };
    // Menus that open on pointer down (word status, Settings) block the page, so the click lands on <html>:
    // then the element under the finger at pointer down counts.
    const onDown = (e: PointerEvent) => {
      const t = perchTarget(e.target);
      st.down = t ? { t, at: performance.now() } : null;
    };
    const onClick = (e: MouseEvent) => {
      const recent = st.down && performance.now() - st.down.at < 1000 ? st.down.t : null;
      st.down = null;
      activate(perchTarget(e.target) ?? recent, e.detail ? { x: e.clientX, y: e.clientY } : undefined);
    };
    const onKey = (e: KeyboardEvent) => {
      if (KEYBOARD_KEYS.has(e.key)) st.lastKey = performance.now();
    };
    const onFocus = (e: FocusEvent) => {
      if (performance.now() - st.lastKey < 600) activate(perchTarget(e.target));
    };
    const onScroll = (e: Event) => {
      // page scroll moves him by itself (absolute layer), unless he sits on a pinned bar
      if (e.target !== document || st.fixed) schedule();
    };

    // first show (or back from a session): his last spot, else home; no movement, resting pose
    if (!st.target || !st.target.isConnected) {
      st.target = null;
      fallBack();
    } else {
      setPose(restPose());
      remeasure();
    }

    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("click", onClick, true);
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("focusin", onFocus, true);
    document.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", schedule);
    window.visualViewport?.addEventListener("resize", schedule);
    const layer = wrap.parentElement!;
    const mo = new MutationObserver((list) => {
      if (list.some((m) => !layer.contains(m.target))) schedule();
    });
    mo.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "style", "hidden", "data-state", "aria-selected"],
    });
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(schedule) : null;
    ro?.observe(document.body);
    return () => {
      clearMotion();
      if (raf) cancelAnimationFrame(raf);
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("focusin", onFocus, true);
      document.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", schedule);
      window.visualViewport?.removeEventListener("resize", schedule);
      mo.disconnect();
      ro?.disconnect();
      st.shown = false;
    };
  }, [active, home, st]);

  if (!active) return null;
  return createPortal(
    <div className="perch-layer" aria-hidden="true">
      <div className={`perch${kick ? " kick" : ""}`} ref={wrapRef} style={{ display: "none" }} data-pose={pose}>
        <div className="perch-mover" ref={moverRef}>
          <TutorialMascot key={`${pose}-${kick}`} pose={pose} size={48} />
        </div>
      </div>
    </div>,
    document.body,
  );
}
