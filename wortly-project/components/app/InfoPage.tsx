// The Info page (gear menu, Info): how to type answers without special characters. The rules are lib/answers.ts;
// typing-info.test.ts checks every example here against them.
import { useContext } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LocaleContext, localizeNode } from "@/lib/localize";
import { OPTIONAL_EXAMPLES, UMLAUT_EXAMPLES } from "@/lib/typing-info";

/** German text: a component of its own, so the page's translation leaves it alone. */
const Sample = ({ german }: { german: string }) => <b lang="de">{german}</b>;

export function InfoPage({ onBack }: { onBack: () => void }) {
  const locale = useContext(LocaleContext);
  return localizeNode((
    <section className="settings-page info-page" aria-label="Info">
      <Button variant="ghost" className="settings-back" onClick={onBack}>
        <ArrowLeft size={16} /> Back
      </Button>
      <h2>Info</h2>
      <section className="settings-group" data-perch-home>
        <h3>Typing umlauts</h3>
        <p>No German keyboard? Type two letters instead.</p>
        <ul className="info-list">
          {UMLAUT_EXAMPLES.map(({ letter, typed, word, answer }) => (
            <li key={letter}>
              <span><Sample german={letter} /> → <Sample german={typed} /></span>
              <span><Sample german={word} /> → <Sample german={answer} /></span>
            </li>
          ))}
        </ul>
        <p>Just leaving out the dots is a mistake: schon and schön are different words.</p>
      </section>
      <section className="settings-group">
        <h3>You can leave out</h3>
        <ul className="info-list">
          {OPTIONAL_EXAMPLES.map(({ rule, word, answer }) => (
            <li key={rule}>
              <span>{rule}</span>
              <span><Sample german={word} /> → <Sample german={answer} /></span>
            </li>
          ))}
        </ul>
      </section>
    </section>
  ), locale);
}
