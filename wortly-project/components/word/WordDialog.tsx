// The Add word / Edit word dialog (moved verbatim from app/page.tsx). State and saving: hooks/use-word-editor.ts.
import { useContext } from "react";
import { Dialog, DialogContent, DialogTitle, DialogClose, DialogDescription } from "@/components/ui/dialog";
import { X, Camera } from "lucide-react";
import { WordTitle } from "@/components/word/WordTitle";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import type { Status } from "@/app/types";
import { stateLabel, kinds } from "@/lib/labels";
import type { WordKind, Article } from "@/app/word-data";
import { WORD_PICTURES_ENABLED } from "@/app/config";
import { WordPicture } from "@/components/word-picture";
import { Button } from "@/components/ui/button";
import { LocaleContext, localizeNode } from "@/lib/localize";
import type { useWordEditor } from "@/hooks/use-word-editor";

export type WordDialogProps = {
  editor: ReturnType<typeof useWordEditor>;
  pictures: Record<string, string>;
};

export function WordDialog({ editor, pictures }: WordDialogProps) {
  return (
    <Dialog open={editor.dialog} onOpenChange={editor.setDialog}>
      <DialogContent className="word-dialog editable-word-dialog" showCloseButton={false}>
        <WordDialogBody editor={editor} pictures={pictures} />
      </DialogContent>
    </Dialog>
  );
}

// Its own component, so nothing in it is built while the dialog is closed.
function WordDialogBody({ editor, pictures }: WordDialogProps) {
  const { editing, save, editStatus, setEditStatus, newKind, setNewKind, newArticle, setNewArticle, newGerman, setNewGerman, newPlural, setNewPlural, editPastParticiple, setEditPastParticiple, editPastAuxiliary, setEditPastAuxiliary, newMeaning, setNewMeaning, newHint, setNewHint, newTip, setNewTip, photoDraft, photoInputRef, setPhotoDraft, choosePhoto } = editor;
  const locale = useContext(LocaleContext);
  return localizeNode((
      <>
        <div className="word-dialog-bar">
          <DialogTitle>
            {editing ? "Edit word" : "Add your own A1 word"}
          </DialogTitle>
          <DialogClose asChild>
            <button type="button" className="word-dialog-close" aria-label="Close">
              <X size={18} strokeWidth={2.8} />
              <span>Close</span>
            </button>
          </DialogClose>
        </div>
        <DialogDescription className="word-dialog-desc">
          {editing
            ? "Update the word, its forms, meaning, status, or memory tip."
            : "Add nouns, verbs, phrases, or any word you need."}
        </DialogDescription>
        <form className="word-form" onSubmit={save}>
          {editing && (
            <>
              <WordTitle word={editing} />
              <label>
                Status
                <Select
                  value={editStatus}
                  onValueChange={(v) => setEditStatus(v as Status)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(["new", "learning", "needs", "known"] as Status[]).map(
                      (s) => (
                        <SelectItem value={s} key={s}>
                          {stateLabel[s]}
                        </SelectItem>
                      ),
                    )}
                  </SelectContent>
                </Select>
              </label>
            </>
          )}
          <label>
            Word type
            <Select
              value={newKind}
              onValueChange={(v) => setNewKind(v as WordKind)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {kinds.map((k) => (
                  <SelectItem key={k.value} value={k.value}>
                    {k.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
          {newKind === "noun" && (
            <label>
              Article
              <Select
                value={newArticle}
                onValueChange={(v) => setNewArticle(v as Article)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(["der", "die", "das"] as Article[]).map((a) => (
                    <SelectItem value={a} key={a}>
                      {a}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </label>
          )}
          <label>
            German
            <input
              required
              value={newGerman}
              onChange={(e) => setNewGerman(e.target.value)}
              placeholder={newKind === "verb" ? "anfangen" : "Wohnung"}
            />
          </label>
          {newKind === "noun" && (
            <label>
              Plural
              <input
                value={newPlural}
                onChange={(e) => setNewPlural(e.target.value)}
                placeholder="Wohnungen"
              />
            </label>
          )}
          {newKind === "verb" && (!editing || editing.past?.kind !== "preterite") && (
            <>
              <label>
                Past participle (optional)
                <input
                  value={editPastParticiple}
                  onChange={(e) => setEditPastParticiple(e.target.value)}
                  placeholder="gemacht"
                />
              </label>
              <label>
                Helping verb
                <Select value={editPastAuxiliary} onValueChange={(value) => setEditPastAuxiliary(value as "haben" | "sein")}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="haben">haben</SelectItem>
                    <SelectItem value="sein">sein</SelectItem>
                  </SelectContent>
                </Select>
              </label>
            </>
          )}
          <label>
            {locale === "uk" ? "Значення українською" : "English meaning"}
            <input
              required
              value={newMeaning}
              onChange={(e) => setNewMeaning(e.target.value)}
              placeholder={locale === "uk" ? "починати" : "to begin"}
            />
          </label>
          <label>
            Hint (optional)
            <input
              value={newHint}
              onChange={(e) => setNewHint(e.target.value)}
              placeholder="Shown before you answer"
            />
          </label>
          <label>
            Memory tip (optional)
            <input
              value={newTip}
              onChange={(e) => setNewTip(e.target.value)}
              placeholder="an + fangen → starts separately"
            />
          </label>
          {WORD_PICTURES_ENABLED && (() => {
            const savedPhoto = editing ? pictures[editing.id] : undefined;
            const shownPhoto = photoDraft === undefined ? savedPhoto : photoDraft;
            return (
              <div className="word-photo-field">
                <span className="word-photo-label">Photo (optional)</span>
                <div className="word-photo-row">
                  {shownPhoto ? (
                    <img className="word-photo-preview" src={shownPhoto} alt="" />
                  ) : editing ? (
                    <WordPicture wordId={editing.id} size="md" className="word-photo-emoji" />
                  ) : null}
                  <Button type="button" variant="outline" onClick={() => photoInputRef.current?.click()}>
                    <Camera size={16} /> {shownPhoto ? "Change photo" : "Choose photo"}
                  </Button>
                  {shownPhoto && (
                    <Button type="button" variant="ghost" onClick={() => setPhotoDraft(null)}>
                      Remove photo
                    </Button>
                  )}
                </div>
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  data-testid="word-photo-input"
                  onChange={choosePhoto}
                />
              </div>
            );
          })()}
          <Button type="submit">Save</Button>
        </form>
      </>
  ), locale);
}
