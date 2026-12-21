// Added / skipped pills after a Sort new words round (moved from app/page.tsx).
import { useContext } from "react";
import { LocaleContext, localizeNode } from "@/lib/localize";

export function SortCounts({ added, skipped }: { added: number; skipped: number }) {
  const locale = useContext(LocaleContext);
  return localizeNode((
    <ul className="round-summary">
      <li className="round-added">{`${added} added to learning`}</li>
      <li className="round-skipped">{`${skipped} skipped`}</li>
    </ul>
  ), locale);
}
