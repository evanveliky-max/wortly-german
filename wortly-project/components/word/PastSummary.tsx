// Perfekt form of a verb (moved from app/page.tsx).
import { VocabWord } from "@/app/word-data";
import { useContext } from "react";
import { LocaleContext, localizeNode } from "@/lib/localize";

export function PastSummary({ word }: { word: VocabWord }) {
  const locale = useContext(LocaleContext);
  const past = word.past;
  if (!past) return null;
  return localizeNode((
    <div className="past-summary">
      <strong>{past.kind === "perfekt" ? "Perfekt" : "Past of sein / haben"}</strong>
      <span>{past.kind === "perfekt"
        ? `${past.auxiliary === "haben" ? "ich habe" : "ich bin"} ${past.participle}`
        : `ich ${past.ich} · du ${past.du} · er/sie/es ${past.er} · wir ${past.wir} · ihr ${past.ihr} · sie/Sie ${past.sie}`}</span>
    </div>
  ), locale);
}
