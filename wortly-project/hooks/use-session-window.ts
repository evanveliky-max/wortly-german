// Session window (moved verbatim from app/page.tsx; iOS-sensitive, see AGENTS.md "Session window", "Touch lock",
// "Debug panel"). Called in Home where the effect used to be.
import { useEffect } from "react";
import { COMPACT_ON_PHONES } from "@/app/config";

export function useSessionWindow(sessionOpen: boolean, setSessionOpen: (open: boolean) => void) {
  // Focused session window: lock page scroll, follow the visual viewport (on-screen keyboard),
  // Esc closes, Enter moves on after an answer.
  useEffect(() => {
    if (!sessionOpen) return;
    const root = document.documentElement;
    const scrollY = window.scrollY;
    document.body.style.top = `${-scrollY}px`;
    root.classList.add("session-lock");
    const vv = window.visualViewport;
    let fullH = 0;
    const sync = () => {
      const h = vv ? vv.height : window.innerHeight;
      fullH = Math.max(fullH, h, window.innerHeight);
      root.style.setProperty("--vvh", `${h}px`);
      root.style.setProperty("--vvt", `${vv ? vv.offsetTop : 0}px`);
      root.style.setProperty("--fullh", `${fullH}px`);
      // Short window (on-screen keyboard open): compact layout and keep the focused field visible.
      const compactAlways = COMPACT_ON_PHONES && window.innerWidth <= 760;
      root.classList.toggle("session-short", compactAlways || h < fullH - 120 || h < 520);
      paintDebug();
      const active = document.activeElement as HTMLElement | null;
      if (active?.matches?.(".session-window .practice-card input"))
        requestAnimationFrame(() => active.scrollIntoView({ block: "nearest" }));
    };
    const onOrient = () => {
      fullH = 0;
      sync();
    };
    window.addEventListener("orientationchange", onOrient);
    // iOS slides the page when the keyboard opens/closes and reports it late: follow every frame for a moment.
    let trackUntil = 0;
    let trackRaf = 0;
    const track = () => {
      trackUntil = performance.now() + 700;
      if (trackRaf) return;
      const tick = () => {
        sync();
        trackRaf = performance.now() < trackUntil ? requestAnimationFrame(tick) : 0;
      };
      trackRaf = requestAnimationFrame(tick);
    };
    document.addEventListener("focusin", track);
    document.addEventListener("focusout", track);
    // ?debug=1 shows a small live panel with the numbers behind the layout.
    let dbg: HTMLDivElement | null = null;
    let lastTouch = "none";
    const debugOn = /[?&]debug=1/.test(window.location.search);
    const paintDebug = () => {
      if (!dbg) return;
      const card = document.querySelector<HTMLElement>(".session-window .practice-card");
      const head = document.querySelector<HTMLElement>(".session-window .session-header");
      const win = document.querySelector<HTMLElement>(".session-window");
      const wr = win?.getBoundingClientRect();
      dbg.textContent = [
        `vv h=${vv ? Math.round(vv.height) : "-"} top=${vv ? Math.round(vv.offsetTop) : "-"} inner=${window.innerHeight}`,
        `win top=${wr ? Math.round(wr.top) : "-"} h=${wr ? Math.round(wr.height) : "-"} scrollY=${Math.round(window.scrollY)}`,
        `head top=${head ? Math.round(head.getBoundingClientRect().top) : "-"}`,
        card ? `card st=${Math.round(card.scrollTop)} sh=${card.scrollHeight} ch=${card.clientHeight}` : "card none",
        `touch: ${lastTouch}`,
        `active: ${(document.activeElement as HTMLElement | null)?.className || document.activeElement?.tagName}`,
      ].join("\n");
    };
    if (debugOn) {
      dbg = document.createElement("div");
      dbg.setAttribute("style", "position:fixed;left:4px;top:4px;z-index:99999;pointer-events:none;background:rgba(0,0,0,.72);color:#9f9;font:10px/1.3 monospace;padding:4px 6px;border-radius:6px;white-space:pre;max-width:90vw");
      document.body.appendChild(dbg);
    }
    sync();
    vv?.addEventListener("resize", sync);
    vv?.addEventListener("scroll", sync);
    window.addEventListener("resize", sync);
    const onCardScroll = () => paintDebug();
    document.addEventListener("scroll", onCardScroll, { passive: true, capture: true });
    let hadResult = false;
    const onKeyCapture = (e: KeyboardEvent) => {
      hadResult = !!document.querySelector(".session-window [data-result]");
      if (e.key === "Escape" && !document.querySelector('[role="menu"],[role="listbox"],[role="dialog"]')) {
        setSessionOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || e.repeat || !hadResult) return;
      const t = e.target as HTMLElement | null;
      if (t && t.closest("button,[role=menuitem],a")) return;
      const next = document.querySelector<HTMLElement>(".session-window .result-actions > button:last-child");
      if (next) {
        e.preventDefault();
        next.click();
      }
    };
    // Nothing under the window may scroll (iPhone lets the page pan when the keyboard is up).
    // Touch scrolling is allowed only inside the card, and never chains out of it.
    let touchY = 0;
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (e: TouchEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target || e.touches.length !== 1) return;
      if (target.closest('[role="menu"],[role="listbox"],[role="dialog"]')) {
        lastTouch = "allowed (menu)";
        return;
      }
      const card = target.closest<HTMLElement>(".session-window .practice-card, .session-window > .empty-state");
      if (card && card.scrollHeight > card.clientHeight + 1) {
        const dy = e.touches[0].clientY - touchY;
        const atTop = card.scrollTop <= 0;
        const atBottom = card.scrollTop + card.clientHeight >= card.scrollHeight - 1;
        if (!((dy > 0 && atTop) || (dy < 0 && atBottom))) {
          lastTouch = `allowed (card scrolls, dy=${Math.round(dy)})`;
          paintDebug();
          return;
        }
        lastTouch = `BLOCKED at boundary (dy=${Math.round(dy)}, top=${atTop}, bottom=${atBottom})`;
      } else {
        lastTouch = card
          ? `BLOCKED (card not scrollable sh=${card.scrollHeight} ch=${card.clientHeight})`
          : `BLOCKED (not in card: ${target.className || target.tagName})`;
      }
      paintDebug();
      if (e.cancelable) e.preventDefault();
    };
    document.addEventListener("touchstart", onTouchStart, { passive: true });
    document.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("keydown", onKeyCapture, true);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("touchstart", onTouchStart);
      document.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("orientationchange", onOrient);
      document.removeEventListener("scroll", onCardScroll, true);
      document.removeEventListener("focusin", track);
      document.removeEventListener("focusout", track);
      if (trackRaf) cancelAnimationFrame(trackRaf);
      dbg?.remove();
      root.classList.remove("session-lock", "session-short");
      document.body.style.top = "";
      window.scrollTo(0, scrollY);
      root.style.removeProperty("--fullh");
      root.style.removeProperty("--vvh");
      root.style.removeProperty("--vvt");
      vv?.removeEventListener("resize", sync);
      vv?.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
      window.removeEventListener("keydown", onKeyCapture, true);
      window.removeEventListener("keydown", onKey);
    };
  }, [sessionOpen]);
}
