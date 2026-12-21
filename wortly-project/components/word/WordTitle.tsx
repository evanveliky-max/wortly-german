// German word with its article colour and speaker button (moved from app/page.tsx).
import { VocabWord } from "@/app/word-data";
import { genderClass, label } from "@/lib/words";
import { Volume2 } from "lucide-react";

export function WordTitle({ word, onSpeak }: { word: VocabWord; onSpeak?: () => void }) {
  return (
    <h2
      className={`${
        word.article ? `gender-word ${genderClass[word.article]}` : "plain-word"
      }${onSpeak ? " has-speak" : ""}${label(word).length > 19 ? " word-xl" : label(word).length > 13 ? " word-lg" : ""}`}
    >
      {label(word)}
      {onSpeak && (
        <button
          type="button"
          className="speak-in-word"
          aria-label="Pronounce word"
          title="Pronounce word"
          onClick={onSpeak}
        >
          <Volume2 size={20} />
        </button>
      )}
    </h2>
  );
}
