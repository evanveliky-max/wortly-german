// Attempts, mistakes and accuracy of one word (moved from app/page.tsx).
import { ProgressItem } from "@/app/types";
import { useLocalized } from "@/lib/localize";
import { answerMistakes, answerAccuracy } from "@/lib/progress";

export function WordStats({
  progress,
  compact = false,
}: {
  progress?: ProgressItem;
  compact?: boolean;
}) {
  const localize = useLocalized();
  const attempts = progress?.seen || 0;
  const mistakes = progress ? answerMistakes(progress) : 0;
  const accuracyValue = answerAccuracy(progress);
  const accuracy = accuracyValue === null ? "—" : `${accuracyValue}%`;
  return localize((
    <div
      className={`word-stats${compact ? " word-stats-compact" : ""}`}
      aria-label="Current word statistics"
    >
      <div>
        <strong>{attempts}</strong>
        <span>Attempts</span>
      </div>
      <div>
        <strong>{mistakes}</strong>
        <span>Mistakes</span>
      </div>
      <div>
        <strong>{accuracy}</strong>
        <span>Accuracy</span>
      </div>
    </div>
  ));
}
