// Added / skipped pills after a Sort new words round (moved from app/page.tsx).
import { useLocalized } from "@/lib/localize";

export function SortCounts({ added, skipped }: { added: number; skipped: number }) {
  const localize = useLocalized();
  return localize((
    <ul className="round-summary">
      <li className="round-added">{`${added} added to learning`}</li>
      <li className="round-skipped">{`${skipped} skipped`}</li>
    </ul>
  ));
}
