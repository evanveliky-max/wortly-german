// The full-page Settings: language, animations, tutorial, backup and practice (last, owner 2026-12-22). Opened by Other settings in the gear menu
// in place of the tabs, Back returns to the same tab.
import { useContext, useRef, type ReactNode } from "react";
import { ArrowLeft, Check, Download, GraduationCap, Minus, Plus, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { KNOWN_AFTER_MAX, KNOWN_AFTER_MIN } from "@/app/config";
import { downloadBackup, importBackup } from "@/lib/backup-file";
import { LocaleContext, localizeNode } from "@/lib/localize";
import type { useDisplaySettings } from "@/hooks/use-settings";

export type SettingsPageProps = {
  settings: ReturnType<typeof useDisplaySettings>;
  changeLocale: (selected: "en" | "uk") => void;
  showTutorial: () => void;
  onBack: () => void;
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

/** A number from KNOWN_AFTER_MIN to KNOWN_AFTER_MAX with minus and plus. */
const stepper = (id: string, value: number, change: (next: number) => void) => (
  <div className="settings-stepper" role="group" aria-labelledby={id}>
    <button type="button" aria-label="Fewer" disabled={value <= KNOWN_AFTER_MIN} onClick={() => change(value - 1)}>
      <Minus size={16} />
    </button>
    <output aria-live="polite">{value}</output>
    <button type="button" aria-label="More" disabled={value >= KNOWN_AFTER_MAX} onClick={() => change(value + 1)}>
      <Plus size={16} />
    </button>
  </div>
);

export function SettingsPage({ settings, changeLocale, showTutorial, onBack }: SettingsPageProps) {
  const { animations, changeAnimations, perchOn, changePerchOn, knownAfter, changeKnownAfter, practiceAfter, changePracticeAfter } = settings;
  const locale = useContext(LocaleContext);
  const backupInputRef = useRef<HTMLInputElement>(null);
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
            onCheckedChange={changeAnimations}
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
            onCheckedChange={changePerchOn}
          />,
          !animations,
        )}
      </section>
      <section className="settings-group">
        <h3>Help</h3>
        <Button
          variant="outline"
          onClick={showTutorial}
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
          stepper("set-known", knownAfter, changeKnownAfter),
        )}
        {row(
          "set-practice",
          "Mistakes before Needs practice",
          "When a Known word has this many mistakes, the stats after a round or session offer to move it to Needs practice.",
          stepper("set-practice", practiceAfter, changePracticeAfter),
        )}
      </section>
    </section>
  ), locale);
}
