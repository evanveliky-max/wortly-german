// The app header: brand, word counts, Settings (opens components/app/SettingsPage.tsx) and Add word.
import { Button } from "@/components/ui/button";
import { Plus, Settings } from "lucide-react";
import type { Status } from "@/app/types";
import { useLocalized } from "@/lib/localize";

export type AppHeaderProps = {
  counts: Record<Status, number>;
  openSettings: () => void;
  openNew: () => void;
};

export function AppHeader({ counts, openSettings, openNew }: AppHeaderProps) {
  const localize = useLocalized();
  return localize((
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
      <Button
        variant="outline"
        className="header-backup-button"
        aria-label="Settings"
        data-tour="settings"
        onClick={openSettings}
      >
        <Settings size={16} /> Settings
      </Button>
      <Button
        data-tour="add-word"
        onClick={openNew}
      >
        <Plus size={16} /> Add word
      </Button>
    </header>
  ));
}
