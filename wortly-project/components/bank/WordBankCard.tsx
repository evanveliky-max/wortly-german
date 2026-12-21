// One word card in the Word bank (moved from app/page.tsx).
import { memo, useContext } from "react";
import { VocabWord } from "@/app/word-data";
import { ProgressItem, Status } from "@/app/types";
import { LocaleContext, localizeNode } from "@/lib/localize";
import { state, required } from "@/lib/progress";
import { builtInTip } from "@/lib/tips";
import { Button } from "@/components/ui/button";
import { label, pluralText, hasPlural, hasConjugation } from "@/lib/words";
import { playWord } from "@/lib/speech";
import { Volume2, Pencil, Lightbulb, ChevronDown, Eye, BookOpen, Brain, Check } from "lucide-react";
import { WordPicture } from "@/components/word-picture";
import { WordTitle } from "@/components/word/WordTitle";
import { meaningForLocale } from "@/lib/meanings";
import { PluralSpeechButton } from "@/components/word/PluralSpeechButton";
import { ConjugationSummary } from "@/components/word/ConjugationSummary";
import { PastSummary } from "@/components/word/PastSummary";
import { WordStats } from "@/components/word/WordStats";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuLabel, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { stateLabel } from "@/lib/labels";

export const WordBankCard = memo(function WordBankCard({
  word,
  itemProgress,
  personalTip,
  onEdit,
  onChangeStatus,
}: {
  word: VocabWord;
  itemProgress?: ProgressItem;
  personalTip?: string;
  onEdit: (word: VocabWord, itemProgress?: ProgressItem, personalTip?: string) => void;
  onChangeStatus: (word: VocabWord, status: Status) => void;
}) {
  const locale = useContext(LocaleContext);
  const status = state(word, itemProgress);
  const tip = personalTip?.trim() || builtInTip(word);
  const passed = required(word).filter((mode) => itemProgress?.passed?.[mode]).length;
  return localizeNode((
    <article className="word-card" data-tour="word-card">
      <div className="word-meta">
        <b>{word.kind}</b>
        <div>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Pronounce ${label(word)}`}
            title="Pronounce word"
            onClick={() => playWord(word)}
          >
            <Volume2 size={15} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Edit ${label(word)}`}
            title="Edit word"
            onClick={() => onEdit(word, itemProgress, personalTip)}
          >
            <Pencil size={15} />
          </Button>
        </div>
      </div>
      <div className="word-card-title">
        <WordPicture wordId={word.id} size="md" />
        <WordTitle word={word} />
      </div>
      <p className="word-card-meaning">{meaningForLocale(word.meaning, locale)}</p>
      {word.kind === "noun" && (
        <small className="plural-card-line">
          plural · <b>{pluralText(word)}</b>
          {hasPlural(word) && <PluralSpeechButton word={word} />}
        </small>
      )}
      {(hasConjugation(word) || word.past || word.example || tip) && (
        <details className="word-card-details">
          <summary>
            <Lightbulb size={14} />
            Learning help
            <ChevronDown size={14} />
          </summary>
          <div className="word-card-details-body">
            {hasConjugation(word) && <ConjugationSummary word={word} compact />}
            {word.past && <PastSummary word={word} />}
            {word.example && <blockquote>{word.example}</blockquote>}
            {tip && (
              <small className="word-card-tip">
                <Lightbulb size={13} />
                {tip}
              </small>
            )}
          </div>
        </details>
      )}
      <WordStats progress={itemProgress} compact />
      <div className="card-status">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className={`card-status-button card-status-badge status-${status}`}
              aria-label={`Change status for ${label(word)}. Current status: ${stateLabel[status]}`}
            >
              {stateLabel[status]}
              <ChevronDown size={13} />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="practice-word-menu">
            <DropdownMenuLabel>Change status</DropdownMenuLabel>
            <DropdownMenuItem
              disabled={status === "new"}
              onSelect={() => onChangeStatus(word, "new")}
            >
              <Eye /> New
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={status === "learning"}
              onSelect={() => onChangeStatus(word, "learning")}
            >
              <BookOpen /> Learning
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={status === "needs"}
              onSelect={() => onChangeStatus(word, "needs")}
            >
              <Brain /> Needs practice
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={status === "known"}
              onSelect={() => onChangeStatus(word, "known")}
            >
              <Check /> Known
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {status === "learning" && passed === required(word).length && (
        <Button
          variant="outline"
          className="word-status-action"
          onClick={() => onChangeStatus(word, "known")}
        >
          <Check size={15} />
          Move to known
        </Button>
      )}
    </article>
  ), locale);
});
