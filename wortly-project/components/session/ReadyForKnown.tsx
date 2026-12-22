// Round and session stats screens: words answered correctly often enough in every exercise, with an offer to move
// them to Known (lib/mastery.ts). Nothing moves without a tap; a word left here is offered again next time.
import { useContext, useState } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { VocabWord } from "@/app/word-data";
import { LocaleContext, localizeNode } from "@/lib/localize";
import { meaningForLocale } from "@/lib/meanings";
import { label } from "@/lib/words";

/** Rows shown before "Show all", so the screen's own buttons stay close. */
const FIRST_ROWS = 5;

export type KnownOffer = { words: VocabWord[]; times: number; moveToKnown: (words: VocabWord[]) => void };

export function ReadyForKnown({ words, times, moveToKnown }: KnownOffer) {
  const locale = useContext(LocaleContext);
  const [all, setAll] = useState(false);
  if (!words.length) return null;
  const rows = all ? words : words.slice(0, FIRST_ROWS);
  return localizeNode((
    <section className="ready-known" aria-label="Ready for Known">
      <h3>Ready for Known</h3>
      <p>{`Every exercise answered correctly at least ${times}×`}</p>
      <ul>
        {rows.map((word) => (
          <li key={word.id}>
            <span>
              <b>{label(word)}</b>
              <small>{meaningForLocale(word.meaning, locale)}</small>
            </span>
            <Button variant="outline" aria-label={`Move ${label(word)} to known`} onClick={() => moveToKnown([word])}>
              <Check size={15} /> Known
            </Button>
          </li>
        ))}
      </ul>
      {rows.length < words.length && (
        <Button variant="ghost" onClick={() => setAll(true)}>{`Show all (${words.length})`}</Button>
      )}
      {words.length > 1 && (
        <Button className="ready-known-all" onClick={() => moveToKnown(words)}>
          <Check size={16} /> {`Move all to known (${words.length})`}
        </Button>
      )}
    </section>
  ), locale);
}
