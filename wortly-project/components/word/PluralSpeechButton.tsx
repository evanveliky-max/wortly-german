// Speaker button that reads the plural (moved from app/page.tsx).
import { VocabWord } from "@/app/word-data";
import { useContext } from "react";
import { LocaleContext, localizeNode } from "@/lib/localize";
import { Button } from "@/components/ui/button";
import { pluralText } from "@/lib/words";
import { playPlural } from "@/lib/speech";
import { Volume2 } from "lucide-react";

export function PluralSpeechButton({ word }: { word: VocabWord }) {
  const locale = useContext(LocaleContext);
  return localizeNode((
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="plural-speech-button"
      aria-label={`Pronounce plural ${pluralText(word)}`}
      title="Pronounce plural"
      onClick={() => playPlural(word)}
    >
      <Volume2 size={15} />
    </Button>
  ), locale);
}
