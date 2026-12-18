import * as React from "react";
import { createPortal } from "react-dom";
import { TOUR_STEPS, type MascotPose, type TourStep } from "@/lib/tutorial";
import { TutorialMascot } from "./TutorialMascot";

type T = (s: string) => string;

/** Rounded speech bubble with a tail on the side of the mascot. */
function SpeechBubble({
  tail,
  title,
  aside,
  children,
  footer,
}: {
  tail: "left" | "right" | "bottom";
  title?: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className={`tut-bubble tail-${tail}`}>
      {(title || aside) && (
        <div className="tut-head">
          {title && <strong className="tut-title">{title}</strong>}
          {aside}
        </div>
      )}
      <div className="tut-text" aria-live="polite">
        {children}
      </div>
      {footer && <div className="tut-actions">{footer}</div>}
    </div>
  );
}

/** Full-screen intro: who Wursti is, what Wortly is, language switch, then tour or skip. */
export function IntroScreen({
  t,
  locale,
  onLocale,
  onGreet,
  onStart,
  onSkip,
}: {
  t: T;
  locale: "en" | "uk";
  onLocale: (l: "en" | "uk") => void;
  onGreet: () => void;
  onStart: () => void;
  onSkip: () => void;
}) {
  const [page, setPage] = React.useState(0);
  const greeted = React.useRef(false);
  const primary = React.useRef<HTMLButtonElement>(null);
  // Browsers block speech before the first tap, so Wursti says "Hallo!" on the first tap anywhere on the intro.
  const greet = () => {
    if (greeted.current) return;
    greeted.current = true;
    onGreet();
  };
  React.useEffect(() => {
    primary.current?.focus({ preventScroll: true });
  }, [page]);
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onSkip();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onSkip]);
  return createPortal(
    <div
      className="tut-intro"
      role="dialog"
      aria-modal="true"
      aria-label={t("Wortly tutorial")}
      onPointerDownCapture={greet}
    >
      <div className="tut-lang" role="group" aria-label={t("Language")}>
        <button type="button" aria-pressed={locale === "en"} onClick={() => onLocale("en")}>
          EN
        </button>
        <button type="button" aria-pressed={locale === "uk"} onClick={() => onLocale("uk")}>
          UK
        </button>
      </div>
      <div className="tut-intro-body" key={page}>
        <span className="tut-intro-mascot" role="img" aria-label={t("Wursti, the Wortly mascot")}>
          <TutorialMascot pose={page === 0 ? "wave" : "card"} size={120} />
        </span>
        <SpeechBubble tail="bottom" title={page === 0 ? t("Hallo! I'm Wursti.") : t("How it works")}>
          {page === 0 ? (
            <>
              <p>{t("Wortly helps you learn the words for the Goethe A1 German exam with flash cards.")}</p>
              <p>{t("About 700 words, and you can add your own. I remember which words you know and bring back the ones you miss.")}</p>
            </>
          ) : (
            <ol className="tut-steps">
              <li>{t("Sort new words: choose what to learn.")}</li>
              <li>{t("Practice them in short sessions.")}</li>
              <li>{t("Refresh known words so they stick.")}</li>
            </ol>
          )}
        </SpeechBubble>
      </div>
      <div className="tut-intro-actions">
        {page === 0 ? (
          <button ref={primary} type="button" className="tut-btn primary" onClick={() => setPage(1)}>
            {t("Next")}
          </button>
        ) : (
          <button ref={primary} type="button" className="tut-btn primary" onClick={onStart}>
            {t("Show me around")}
          </button>
        )}
        <button type="button" className="tut-btn ghost" onClick={onSkip}>
          {t("Skip, I'll explore")}
        </button>
      </div>
    </div>,
    document.body,
  );
}

type Rect = { top: number; left: number; width: number; height: number };
const PAD = 6;
const GAP = 10;
const MARGIN = 8;

function viewport() {
  const vv = window.visualViewport;
  return { w: vv?.width ?? window.innerWidth, h: vv?.height ?? window.innerHeight };
}

function findTarget(step: TourStep) {
  return step.target ? document.querySelector<HTMLElement>(`[data-tour="${step.target}"]`) : null;
}

/** Guided tour: dims the page, cuts out the current target, Wursti jumps next to it with a bubble. */
export function TourOverlay({
  t,
  onStepEnter,
  onClose,
}: {
  t: T;
  onStepEnter: (step: TourStep) => void;
  onClose: (how: "skip" | "finish" | "sort") => void;
}) {
  const [index, setIndex] = React.useState(0);
  const [rect, setRect] = React.useState<Rect | null>(null);
  const [guideH, setGuideH] = React.useState(0);
  const [vp, setVp] = React.useState(viewport);
  const guideRef = React.useRef<HTMLDivElement>(null);
  const nextRef = React.useRef<HTMLButtonElement>(null);
  const enterRef = React.useRef(onStepEnter);
  enterRef.current = onStepEnter;
  const step = TOUR_STEPS[index];
  const last = index === TOUR_STEPS.length - 1;

  const measure = React.useCallback(() => {
    setVp(viewport());
    const el = findTarget(TOUR_STEPS[index]);
    if (!el) return setRect(null);
    const r = el.getBoundingClientRect();
    if (!r.width && !r.height) return setRect(null);
    setRect({ top: r.top, left: r.left, width: r.width, height: r.height });
  }, [index]);

  // Enter the step: switch tab/mode, wait for the DOM, scroll the target near the top, measure.
  React.useLayoutEffect(() => {
    enterRef.current(TOUR_STEPS[index]);
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        const el = findTarget(TOUR_STEPS[index]);
        if (el) {
          const r = el.getBoundingClientRect();
          const { h } = viewport();
          const room = (guideRef.current?.offsetHeight ?? 220) + PAD + GAP + MARGIN;
          // Leave the target where it is if the guide fits below it. Otherwise scroll it up, under the app header
          // (about 72 px) when there is space, higher when the target is tall.
          const fits = r.top >= MARGIN + PAD && r.bottom + room <= h;
          if (!fits) {
            const want = Math.max(MARGIN + PAD, Math.min(72, h - room - r.height));
            window.scrollTo({ top: Math.max(0, window.scrollY + r.top - want), behavior: "auto" });
          }
        }
        measure();
        nextRef.current?.focus({ preventScroll: true });
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [index, measure]);

  React.useEffect(() => {
    const vv = window.visualViewport;
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    vv?.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
      vv?.removeEventListener("resize", measure);
    };
  }, [measure]);

  React.useLayoutEffect(() => {
    const el = guideRef.current;
    if (!el) return;
    setGuideH(el.offsetHeight);
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => setGuideH(el.offsetHeight)) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, []);

  const next = React.useCallback(() => {
    if (last) onClose("finish");
    else setIndex((i) => i + 1);
  }, [last, onClose]);
  const back = React.useCallback(() => setIndex((i) => Math.max(0, i - 1)), []);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose("skip");
      else if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, back, onClose]);

  // Placement: below the target when it fits, else above, else clamped to the screen.
  const guideW = Math.min(440, vp.w - MARGIN * 2);
  let top: number;
  let pointer: MascotPose = step.pose;
  let mascotSide: "left" | "right" = "left";
  let left = (vp.w - guideW) / 2;
  if (rect) {
    const below = rect.top + rect.height + PAD + GAP;
    const above = rect.top - PAD - GAP - guideH;
    if (below + guideH <= vp.h - MARGIN) {
      top = below;
      pointer = "point-up";
    } else if (above >= MARGIN) {
      top = above;
      pointer = "point-down";
    } else {
      top = Math.max(MARGIN, vp.h - guideH - MARGIN);
      pointer = "point-up";
    }
    const cx = rect.left + rect.width / 2;
    left = Math.min(Math.max(MARGIN, cx - guideW / 2), vp.w - guideW - MARGIN);
    mascotSide = cx > vp.w / 2 ? "right" : "left";
  } else {
    top = Math.max(MARGIN, (vp.h - guideH) / 2);
  }
  const pose: MascotPose = rect && (step.pose === "point" || step.pose === "talk") ? pointer : step.pose;

  return createPortal(
    <div className={`tut-tour${rect ? "" : " no-target"}`} role="dialog" aria-modal="true" aria-label={t("Wortly tutorial")}>
      {rect && (
        <div
          className="tut-spot"
          data-step={step.id}
          style={{
            top: rect.top - PAD,
            left: rect.left - PAD,
            width: rect.width + PAD * 2,
            height: rect.height + PAD * 2,
          }}
        />
      )}
      <div
        ref={guideRef}
        className={`tut-guide mascot-${mascotSide}`}
        style={{ top, left, width: guideW }}
        data-step={step.id}
      >
        <span className="tut-hop" key={index}>
          <TutorialMascot pose={pose} size={64} flip={mascotSide === "right"} />
        </span>
        <div className="tut-pop" key={`b${index}`}>
          <SpeechBubble
            tail={mascotSide}
            title={t(step.title)}
            aside={
              !last && (
                <button type="button" className="tut-skip" onClick={() => onClose("skip")}>
                  {t("Skip tour")}
                </button>
              )
            }
            footer={
              <>
                <span className="tut-count">
                  {index + 1} / {TOUR_STEPS.length}
                </span>
                {index > 0 && !last && (
                  <button type="button" className="tut-btn" onClick={back}>
                    {t("Back")}
                  </button>
                )}
                {last ? (
                  <>
                    <button type="button" className="tut-btn" onClick={() => onClose("finish")}>
                      {t("Close")}
                    </button>
                    <button ref={nextRef} type="button" className="tut-btn primary" onClick={() => onClose("sort")}>
                      {t("Sort my first words")}
                    </button>
                  </>
                ) : (
                  <button ref={nextRef} type="button" className="tut-btn primary" onClick={next}>
                    {t("Next")}
                  </button>
                )}
              </>
            }
          >
            <p>{t(step.text)}</p>
          </SpeechBubble>
        </div>
      </div>
    </div>,
    document.body,
  );
}
