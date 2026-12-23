// Round and session stats screens: offers to change a word's status (lib/mastery.ts). "Ready for Known": answered
// correctly often enough in every exercise. "Back to practice": a Known word with too many mistakes. Nothing moves
// without a tap; a word left here is offered again next time.
import { useContext, useState } from "react";
import { Brain, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { VocabWord } from "@/app/word-data";
import { LocaleContext, localizeNode } from "@/lib/localize";
import { meaningForLocale } from "@/lib/meanings";
import { label } from "@/lib/words";

/** Rows shown before "Show all", so the screen's own buttons stay close. */
const FIRST_ROWS = 5;

const KINDS = {
  known: {
    heading: "Ready for Known",
    note: (times: number) => `Every exercise answered correctly at least ${times}×`,
    target: "known",
    action: "Known",
    Icon: Check,
  },
  practice: {
    heading: "Back to practice",
    note: (times: number) => `Mistakes since the word became Known: at least ${times}`,
    target: "practice",
    action: "Practice",
    Icon: Brain,
  },
} as const;

type Offer = { words: VocabWord[]; times: number; move: (words: VocabWord[]) => void };
export type SessionOffers = { known: Offer; practice: Offer };

function WordOffer({ kind, words, times, move }: Offer & { kind: keyof typeof KINDS }) {
  const locale = useContext(LocaleContext);
  const [all, setAll] = useState(false);
  if (!words.length) return null;
  const { heading, note, target, action, Icon } = KINDS[kind];
  const rows = all ? words : words.slice(0, FIRST_ROWS);
  return localizeNode((
    <section className={`word-offer ${kind === "known" ? "ready-known" : "back-to-practice"}`} aria-label={heading}>
      <h3>{heading}</h3>
      <p>{note(times)}</p>
      <ul>
        {rows.map((word) => (
          <li key={word.id}>
            <span>
              <b>{label(word)}</b>
              <small>{meaningForLocale(word.meaning, locale)}</small>
            </span>
            <Button variant="outline" aria-label={`Move ${label(word)} to ${target}`} onClick={() => move([word])}>
              <Icon size={15} /> {action}
            </Button>
          </li>
        ))}
      </ul>
      {rows.length < words.length && (
        <Button variant="ghost" onClick={() => setAll(true)}>{`Show all (${words.length})`}</Button>
      )}
      {words.length > 1 && (
        <Button className="word-offer-all" onClick={() => move(words)}>
          <Icon size={16} /> {`Move all to ${target} (${words.length})`}
        </Button>
      )}
    </section>
  ), locale);
}

export function WordOffers({ known, practice }: SessionOffers) {
  return (
    <>
      <WordOffer kind="practice" {...practice} />
      <WordOffer kind="known" {...known} />
    </>
  );
}
