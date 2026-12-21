// Score tiles of a session or round (moved from app/page.tsx).
import { SessionScore } from "@/app/types";
import { useContext } from "react";
import { LocaleContext, localizeNode } from "@/lib/localize";

export function SessionSummary({ score }: { score: SessionScore }) {
  const locale = useContext(LocaleContext);
  if (!score.attempts) return null;
  const accuracy = Math.round((score.accuracySum / score.attempts) * 100);
  return localizeNode((
    <div className="session-summary" aria-label="Session results">
      <div><strong>{score.attempts}</strong><span>Answered</span></div>
      <div><strong>{score.correct}</strong><span>Correct</span></div>
      <div><strong>{score.withErrors}</strong><span>With mistakes</span></div>
      <div><strong>{accuracy}%</strong><span>Accuracy</span></div>
    </div>
  ), locale);
}
