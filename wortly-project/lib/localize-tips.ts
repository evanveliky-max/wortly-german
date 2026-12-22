// Ukrainian text of one built-in learning tip (lib/tips.ts joins several with " · "; lib/localize.tsx splits them).
import { WORD_TIPS } from "@/app/word-tips";
import { UI_UK } from "@/lib/i18n";

const TIPS_UK = new Map(Object.values(WORD_TIPS));

export function localizeTip(tip: string): string | undefined {
  const exact = TIPS_UK.get(tip) ?? UI_UK[tip];
  if (exact) return exact;
  let m = tip.match(/^Separable verb: (.+)- moves to the end of a main clause\.$/);
  if (m) return `Відокремлюване дієслово: префікс «${m[1]}» переходить у кінець головного речення.`;
  m = tip.match(/^Article tip: nouns ending in -(.+) (always|usually) take (der|die|das)\.$/);
  if (m) return `Підказка щодо артикля: іменники на -${m[1]} ${m[2] === "always" ? "завжди" : "зазвичай"} мають артикль ${m[3]}.`;
  m = tip.match(/^Article tip: (Compound rule: .+)$/);
  if (m) return `Підказка щодо артикля: ${localizeTip(m[1]) ?? m[1]}`;
  m = tip.match(/^Compound rule: (.+ → .+)$/);
  if (m) return `Правило складного слова: ${m[1]}`;
  if (tip === "Plural tip: female nouns ending in -in form the plural with -innen.")
    return "Підказка щодо множини: іменники жіночого роду із закінченням -in утворюють множину із закінченням -innen.";
  return undefined;
}
