// What the learner has typed or picked for the current question, in every drill, and the article shake.
// State moved verbatim from Home; clearAnswers() empties the fields (part of Home's reset()).
import { useState } from "react";
import type { Article, ConjugationPerson } from "@/app/word-data";

export function useAnswerForm() {
  const [meaning, setMeaning] = useState("");
  const [recall, setRecall] = useState("");
  const [article, setArticle] = useState<Article | "">("");
  const [shakeId, setShakeId] = useState(0);
  const [shaking, setShaking] = useState(false);
  const [plural, setPlural] = useState("");
  const [conjugationAnswers, setConjugationAnswers] = useState<
    Partial<Record<ConjugationPerson, string>>
  >({});
  const [pastAuxiliary, setPastAuxiliary] = useState<"haben" | "sein" | "">("");
  const [pastParticiple, setPastParticiple] = useState("");
  const [pastAnswers, setPastAnswers] = useState<Partial<Record<ConjugationPerson, string>>>({});
  const [separableVerb, setSeparableVerb] = useState("");
  const [separablePrefix, setSeparablePrefix] = useState("");
  const clearAnswers = () => {
    setMeaning("");
    setRecall("");
    setArticle("");
    setPlural("");
    setConjugationAnswers({});
    setPastAuxiliary("");
    setPastParticiple("");
    setPastAnswers({});
    setSeparableVerb("");
    setSeparablePrefix("");
  };
  return { meaning, setMeaning, recall, setRecall, article, setArticle, shakeId, setShakeId, shaking, setShaking, plural, setPlural, conjugationAnswers, setConjugationAnswers, pastAuxiliary, setPastAuxiliary, pastParticiple, setPastParticiple, pastAnswers, setPastAnswers, separableVerb, setSeparableVerb, separablePrefix, setSeparablePrefix, clearAnswers };
}
