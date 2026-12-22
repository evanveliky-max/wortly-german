// The full-page Settings: language, animations, tutorial, backup and practice (last, owner 2026-12-22). Opened by the header's Settings button
// in place of the tabs, Back returns to the same tab.
import { useContext, useRef, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { ArrowLeft, Check, Download, GraduationCap, Minus, Plus, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { KNOWN_AFTER_MAX, KNOWN_AFTER_MIN } from "@/app/config";
import { downloadBackup, importBackup } from "@/lib/backup-file";
import { LocaleContext, localizeNode } from "@/lib/localize";
import { clampKnownAfter } from "@/lib/mastery";
import { STORAGE_KEYS } from "@/lib/storage-keys";
import type { useDisplaySettings } from "@/hooks/use-settings";

export type SettingsPageProps = {
  settings: ReturnType<typeof useDisplaySettings>;
  changeLocale: (selected: "en" | "uk") => void;
  setTutorial: Dispatch<SetStateAction<"intro" | "tour" | null>>;
  onBack: () => void;
};

const save = (key: string, value: string) => {
  try { localStorage.setItem(key, value); } catch { /* The setting still holds until the page closes. */ }
};

/** One settings row: text on the left, its control on the right (a plain function, so the page translates it). */
const row = (id: string, name: string, note: string | null, control: ReactNode, off = false) => (
  <div className={`settings-row${off ? " is-off" : ""}`}>
    <div>
      <strong id={id}>{name}</strong>
      {note && <small>{note}</small>}
    </div>
    {control}
  </div>
);

export function SettingsPage({ settings, changeLocale, setTutorial, onBack }: SettingsPageProps) {
  const { animations, setAnimations, perchOn, setPerchOn, knownAfter, setKnownAfter } = settings;
  const locale = useContext(LocaleContext);
  const backupInputRef = useRef<HTMLInputElement>(null);
  const changeKnownAfter = (next: number) => {
    const value = clampKnownAfter(next);
    setKnownAfter(value);
    save(STORAGE_KEYS.knownAfter, String(value));
  };
  return localizeNode((
    <section className="settings-page" aria-label="Settings">
      <Button variant="ghost" className="settings-back" onClick={onBack}>
        <ArrowLeft size={16} /> Back
      </Button>
      <h2>Settings</h2>
      <section className="settings-group" data-perch-home>
        <h3>Language</h3>
        <div className="settings-choice" role="group" aria-label="Language">
          {([["en", "English"], ["uk", "Українська"]] as const).map(([id, name]) => (
            <button key={id} type="button" aria-pressed={locale === id} onClick={() => changeLocale(id)}>
              {locale === id && <Check size={16} />} {name}
            </button>
          ))}
        </div>
      </section>
      <section className="settings-group">
        <h3>Animations</h3>
        {row(
          "set-fx",
          "Animations",
          null,
          <Switch
            aria-labelledby="set-fx"
            checked={animations}
            onCheckedChange={(next) => {
              setAnimations(next);
              save(STORAGE_KEYS.fx, next ? "on" : "off");
            }}
          />,
        )}
        {row(
          "set-perch",
          "Wursti jumps around",
          null,
          <Switch
            aria-labelledby="set-perch"
            disabled={!animations}
            checked={perchOn}
            onCheckedChange={(next) => {
              setPerchOn(next);
              save(STORAGE_KEYS.perch, next ? "on" : "off");
            }}
          />,
          !animations,
        )}
      </section>
      <section className="settings-group">
        <h3>Help</h3>
        <Button
          variant="outline"
          onClick={() => {
            onBack();
            setTutorial("intro");
          }}
        >
          <GraduationCap size={17} /> Show tutorial
        </Button>
      </section>
      <section className="settings-group">
        <h3>Data safety</h3>
        <p>Your progress lives only in this browser. Download a backup now and then.</p>
        <div className="settings-buttons">
          <Button variant="outline" onClick={() => downloadBackup(locale)}>
            <Download size={17} /> Download backup
          </Button>
          <Button variant="outline" onClick={() => backupInputRef.current?.click()}>
            <Upload size={17} /> Restore backup
          </Button>
        </div>
        <input
          ref={backupInputRef}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          tabIndex={-1}
          onChange={(event) => importBackup(event, locale)}
          aria-label="Restore Wortly backup file"
        />
      </section>
      <section className="settings-group">
        <h3>Practice</h3>
        {row(
          "set-known",
          "Correct answers before Known",
          "When every exercise of a word has this many correct answers, the stats after a round or session offer to move it to Known.",
          <div className="settings-stepper" role="group" aria-labelledby="set-known">
            <button type="button" aria-label="Fewer" disabled={knownAfter <= KNOWN_AFTER_MIN} onClick={() => changeKnownAfter(knownAfter - 1)}>
              <Minus size={16} />
            </button>
            <output aria-live="polite">{knownAfter}</output>
            <button type="button" aria-label="More" disabled={knownAfter >= KNOWN_AFTER_MAX} onClick={() => changeKnownAfter(knownAfter + 1)}>
              <Plus size={16} />
            </button>
          </div>,
        )}
      </section>
    </section>
  ), locale);
}
