// The Add word / Edit word dialog: its fields, opening it for a word, saving, and the photo choice.
// State and functions moved verbatim from Home.
import { useCallback, useRef, useState, type ChangeEvent, type Dispatch, type FormEvent, type RefObject, type SetStateAction } from "react";
import { toast } from "sonner";
import type { Article, VocabWord, WordKind } from "@/app/word-data";
import type { Status, ProgressItem, ProgressMap, WordEdits } from "@/app/types";
import { defaultHint, isDefaultHint } from "@/lib/words";
import { required, state } from "@/lib/progress";
import { photoToDataUrl, pictureFileProblem, pictureKey } from "@/lib/picture";
import { localizeText } from "@/lib/localize";

type Setter<T> = Dispatch<SetStateAction<T>>;

export function useWordEditor({ locale, hintsRef, setWordEdits, setTips, setHints, setProgress, setCustom, setPictures }: { locale: "en" | "uk"; hintsRef: RefObject<Record<string, string>>; setWordEdits: Setter<WordEdits>; setTips: Setter<Record<string, string>>; setHints: Setter<Record<string, string>>; setProgress: Setter<ProgressMap>; setCustom: Setter<VocabWord[]>; setPictures: Setter<Record<string, string>> }) {
  const [newHint, setNewHint] = useState("");
  const [dialog, setDialog] = useState(false);
  const [editing, setEditing] = useState<VocabWord | null>(null);
  const [newKind, setNewKind] = useState<WordKind>("noun");
  const [newGerman, setNewGerman] = useState("");
  const [newMeaning, setNewMeaning] = useState("");
  const [newArticle, setNewArticle] = useState<Article>("der");
  const [newPlural, setNewPlural] = useState("");
  const [editPastParticiple, setEditPastParticiple] = useState("");
  const [editPastAuxiliary, setEditPastAuxiliary] = useState<"haben" | "sein">("haben");
  const [newTip, setNewTip] = useState("");
  const [editStatus, setEditStatus] = useState<Status>("new");
  // photoDraft: the dialog's unsaved photo choice (undefined = unchanged, null = remove).
  const [photoDraft, setPhotoDraft] = useState<string | null | undefined>(undefined);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const openEdit = useCallback((w: VocabWord, itemProgress?: ProgressItem, personalTip?: string) => {
    setEditing(w);
    setNewKind(w.kind);
    setNewGerman(w.german);
    setNewMeaning(w.meaning);
    setNewArticle(w.article || "der");
    setNewPlural(w.plural === "—" ? "" : w.plural || "");
    setEditPastParticiple(w.past?.kind === "perfekt" ? w.past.participle : "");
    setEditPastAuxiliary(w.past?.kind === "perfekt" ? w.past.auxiliary : "haben");
    setNewTip(personalTip || w.family || "");
    setNewHint(hintsRef.current[w.id] || defaultHint(w.id, locale));
    setEditStatus(state(w, itemProgress));
    setPhotoDraft(undefined);
    setDialog(true);
  }, [locale]);
  // Add word: an empty dialog.
  const openNew = () => {
    setEditing(null);
    setNewKind("noun");
    setNewGerman("");
    setNewMeaning("");
    setNewArticle("der");
    setNewPlural("");
    setEditPastParticiple("");
    setEditPastAuxiliary("haben");
    setNewTip("");
    setNewHint("");
    setPhotoDraft(undefined);
    setDialog(true);
  };
  const save = (e: FormEvent) => {
    e.preventDefault();
    let photoSaved = true;
    if (editing) {
      const editedWord: VocabWord = {
        ...editing,
        kind: newKind,
        german: newGerman.trim(),
        meaning: newMeaning.trim(),
        article: newKind === "noun" ? newArticle : undefined,
        plural: newKind === "noun" ? newPlural.trim() || "—" : undefined,
        past: newKind === "verb"
          ? editPastParticiple.trim()
            ? { kind: "perfekt", auxiliary: editPastAuxiliary, participle: editPastParticiple.trim() }
            : editing.past?.kind === "preterite" ? editing.past : undefined
          : undefined,
      };
      setWordEdits((edits) => ({
        ...edits,
        [editing.id]: {
          kind: editedWord.kind,
          german: editedWord.german,
          meaning: editedWord.meaning,
          article: editedWord.article,
          plural: editedWord.plural,
          past: editedWord.past,
        },
      }));
      setTips((t) => ({ ...t, [editing.id]: newTip }));
      setHints((h) => {
        const { [editing.id]: _old, ...rest } = h;
        // An unchanged built-in hint is not saved as a personal one.
        return newHint.trim() && !isDefaultHint(editing.id, newHint.trim()) ? { ...rest, [editing.id]: newHint.trim() } : rest;
      });
      setProgress((p) => {
        const old = p[editing.id] || { seen: 0, earned: 0, possible: 0 };
        if (editStatus === state(editing, old)) return p;
        return {
          ...p,
          [editing.id]:
            editStatus === "new"
              ? { ...old, status: "new", known: false, drillCorrect: {} }
              : editStatus === "known"
                ? {
                    ...old,
                    statsVersion: 2,
                    status: "known",
                    known: true,
                    knownMistakes: 0,
                    lastPerfect: true,
                    passed: {
                      ...old.passed,
                      ...Object.fromEntries(
                        required(editedWord).map((drill) => [drill, true]),
                      ),
                    },
                  }
                : {
                    ...old,
                    statsVersion: 2,
                    status: editStatus,
                    known: false,
                    lastPerfect: editStatus !== "needs",
                    drillCorrect: {},
                  },
        };
      });
      photoSaved = savePhoto(editing.id);
    } else {
      const w: VocabWord = {
        id: `custom-${Date.now()}`,
        kind: newKind,
        german: newGerman.trim(),
        meaning: newMeaning.trim(),
        topic: "My words",
        custom: true,
        family: newTip || undefined,
        ...(newKind === "noun"
          ? { article: newArticle, plural: newPlural || "—" }
          : {}),
        ...(newKind === "verb" && editPastParticiple.trim()
          ? { past: { kind: "perfekt" as const, auxiliary: editPastAuxiliary, participle: editPastParticiple.trim() } }
          : {}),
      };
      setCustom((c) => [w, ...c]);
      if (newHint.trim()) setHints((h) => ({ ...h, [w.id]: newHint.trim() }));
      photoSaved = savePhoto(w.id);
    }
    setDialog(false);
    // When the photo did not fit, the word is saved without it and only the error toast shows.
    if (photoSaved) toast.success(localizeText("Saved", locale));
  };
  // Writes the dialog's photo choice under the word's own key. false (and a toast) if storage is full;
  // the word itself is saved anyway, without the new photo.
  const savePhoto = (wordId: string): boolean => {
    const draft = photoDraft;
    if (draft === undefined) return true;
    try {
      if (draft) localStorage.setItem(pictureKey(wordId), draft);
      else localStorage.removeItem(pictureKey(wordId));
    } catch {
      toast.error(localizeText("Not enough space for this photo", locale));
      setPhotoDraft(undefined);
      return false;
    }
    setPictures((current) => {
      const { [wordId]: _old, ...rest } = current;
      return draft ? { ...rest, [wordId]: draft } : rest;
    });
    setPhotoDraft(undefined);
    return true;
  };
  const choosePhoto = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const problem = pictureFileProblem(file);
    if (problem) {
      toast.error(localizeText(problem === "size" ? "This photo is too large" : "Please choose a photo", locale));
      return;
    }
    try {
      setPhotoDraft(await photoToDataUrl(file));
    } catch {
      toast.error(localizeText("This photo could not be opened", locale));
    }
  };
  return { dialog, setDialog, editing, setEditing, newKind, setNewKind, newGerman, setNewGerman, newMeaning, setNewMeaning, newArticle, setNewArticle, newPlural, setNewPlural, editPastParticiple, setEditPastParticiple, editPastAuxiliary, setEditPastAuxiliary, newTip, setNewTip, editStatus, setEditStatus, newHint, setNewHint, photoDraft, setPhotoDraft, photoInputRef, openEdit, openNew, save, choosePhoto };
}
