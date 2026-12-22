// Result card after Check, with its actions in the pinned footer (moved from app/page.tsx).
import { VocabWord, Article } from "@/app/word-data";
import { Drill, Status } from "@/app/types";
import { useContext } from "react";
import { LocaleContext, localizeNode } from "@/lib/localize";
import { WordPicture } from "@/components/word-picture";
import { WordTitle } from "@/components/word/WordTitle";
import { meaningForLocale } from "@/lib/meanings";
import { pluralText, hasPlural } from "@/lib/words";
import { PluralSpeechButton } from "@/components/word/PluralSpeechButton";
import { Check, X, Brain, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SessionFooter } from "@/components/session/SessionFooter";

// After Check (every typing mode): the question is replaced by this (owner, 2026-12-19). One word card: the verdict,
// big picture, the word, its meaning, the user's answer in green or red, the article boxes with a tick or a cross
// (drills that asked for the article) and the form the drill asked for. The buttons come last, low on the screen
// where a thumb reaches them. No tip.
export function Result({
  word,
  result,
  drill,
  answers,
  rows,
  pickedArticle,
  separableSentence,
  onSpeak,
  keep,
  status,
  canMarkKnown,
  onNext,
  onKeep,
  onSkip,
  onMarkKnown,
}: {
  word: VocabWord;
  result: { earned: number; possible: number };
  drill: Drill;
  answers: { text: string; ok: boolean }[];
  rows: { person: string; expected: string; answer: string; ok: boolean }[] | null;
  pickedArticle: Article | "" | null;
  separableSentence?: string;
  onSpeak: () => void;
  keep: boolean;
  status: Status;
  canMarkKnown: boolean;
  onNext: (moveToPractice?: boolean) => void;
  onKeep: () => void;
  onSkip: () => void;
  onMarkKnown: () => void;
}) {
  const locale = useContext(LocaleContext);
  const perfect = result.earned === result.possible;
  const chips = [
    ...(pickedArticle && word.article ? [{ text: pickedArticle, ok: pickedArticle === word.article }] : []),
    ...answers,
  ];
  return localizeNode((
    <div data-result className={`result-wrap ${perfect ? "perfect" : "retry"}`}>
    <div className={`result-card ${perfect ? "perfect" : "retry"}`}>
      <WordPicture wordId={word.id} size="lg" />
      <WordTitle word={word} onSpeak={onSpeak} />
      <p className="result-card-meaning">{meaningForLocale(word.meaning, locale)}</p>
      {drill === "forms" && word.kind === "noun" && (
        <div className="plural-with-audio">
          <p>
            Plural: <b>{pluralText(word)}</b>
          </p>
          {hasPlural(word) && <PluralSpeechButton word={word} />}
        </div>
      )}
      {drill === "past" && word.past?.kind === "perfekt" && (
        <p className="result-card-form">
          {word.past.auxiliary === "haben" ? "ich habe" : "ich bin"} {word.past.participle}
        </p>
      )}
      {drill === "separable" && separableSentence && (
        <p className="result-card-form">{separableSentence}</p>
      )}
      {chips.length > 0 && (
        <div className="result-chips">
          {chips.map((chip, i) => (
            <span key={i} className={`result-chip ${chip.ok ? "ok" : "bad"}`}>
              {chip.ok ? <Check size={15} strokeWidth={3} /> : <X size={15} strokeWidth={3} />}
              {chip.text}
            </span>
          ))}
        </div>
      )}
      {rows && (
        <div className="result-rows">
          {rows.map((row) => (
            <div key={row.person} className={`result-row ${row.ok ? "ok" : "bad"}`}>
              <small>{row.person}</small>
              <b>{row.expected}</b>
              <span className="result-row-mark">
                {row.ok ? <Check size={15} strokeWidth={3} /> : <><X size={15} strokeWidth={3} />{row.answer || "…"}</>}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
    <SessionFooter>
    <div className="result-actions">
      {((perfect && canMarkKnown) || status === "learning") && (
        <Button onClick={onMarkKnown}>
          <Check size={17} /> Move to known
        </Button>
      )}
      {((!perfect && status === "known") || status === "learning") && (
        <Button onClick={() => onNext(true)}>
          Add to practice <Brain size={17} />
        </Button>
      )}
      {keep && !perfect && (
        <Button variant="outline" onClick={onKeep}>
          <Check size={17} /> Keep known
        </Button>
      )}
      <Button variant="secondary" onClick={onSkip}>
        Next <ChevronRight size={17} />
      </Button>
    </div>
    </SessionFooter>
    </div>
  ), locale);
}
