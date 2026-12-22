// The app header: brand, word counts, the Settings quick menu and Add word.
import { Button } from "@/components/ui/button";
import { SettingsMenu, type SettingsMenuProps } from "@/components/app/SettingsMenu";
import { Plus } from "lucide-react";
import type { Status } from "@/app/types";
import { useLocalized } from "@/lib/localize";

export type AppHeaderProps = {
  counts: Record<Status, number>;
  menu: SettingsMenuProps;
  openNew: () => void;
};

export function AppHeader({ counts, menu, openNew }: AppHeaderProps) {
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
      <SettingsMenu {...menu} />
      <Button
        data-tour="add-word"
        onClick={openNew}
      >
        <Plus size={16} /> Add word
      </Button>
    </header>
  ));
}
