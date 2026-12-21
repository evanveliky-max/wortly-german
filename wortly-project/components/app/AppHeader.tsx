// The app header: brand, word counts, Settings menu, the hidden backup file input and Add word (moved verbatim from app/page.tsx).
import { useContext, useRef, type Dispatch, type SetStateAction } from "react";
import { importBackup } from "@/lib/backup-file";
import { SettingsMenu } from "@/components/app/SettingsMenu";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import type { Status } from "@/app/types";
import { LocaleContext, localizeNode } from "@/lib/localize";

export type AppHeaderProps = {
  counts: Record<Status, number>;
  changeLocale: (selected: "en" | "uk") => void;
  animations: boolean;
  setAnimations: Dispatch<SetStateAction<boolean>>;
  perchOn: boolean;
  setPerchOn: Dispatch<SetStateAction<boolean>>;
  sessionOpen: boolean;
  setTutorial: Dispatch<SetStateAction<"intro" | "tour" | null>>;
  openNew: () => void;
};

export function AppHeader({ counts, changeLocale, animations, setAnimations, perchOn, setPerchOn, sessionOpen, setTutorial, openNew }: AppHeaderProps) {
  const locale = useContext(LocaleContext);
  const backupInputRef = useRef<HTMLInputElement>(null);
  return localizeNode((
    <header className="app-header">
      <div className="brand">
        <span>W</span>
        <div>
          <strong>Wortly</strong>
          <small>Goethe A1 memory trainer</small>
        </div>
      </div>
      <div className="status-summary">
        <b>{counts.new}</b> new <b>{counts.learning}</b> learning <b>{counts.needs}</b> need practice{" "}
        <b>{counts.known}</b> known
      </div>
      <SettingsMenu changeLocale={changeLocale} animations={animations} setAnimations={setAnimations} perchOn={perchOn} setPerchOn={setPerchOn} sessionOpen={sessionOpen} setTutorial={setTutorial} backupInputRef={backupInputRef} />
      <input
        ref={backupInputRef}
        type="file"
        accept="application/json,.json"
        className="sr-only"
        onChange={(event) => importBackup(event, locale)}
        aria-label="Restore Wortly backup file"
      />
      <Button
        data-tour="add-word"
        onClick={openNew}
      >
        <Plus size={16} /> Add word
      </Button>
    </header>
  ), locale);
}
