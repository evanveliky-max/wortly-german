// The gear button's quick menu: tutorial, Wursti, Animations, and Other settings, which opens the full page
// (components/app/SettingsPage.tsx). The two switches are the same settings as on the page (hooks/use-settings.ts).
import { Check, GraduationCap, Settings, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { useDisplaySettings } from "@/hooks/use-settings";
import { useLocalized } from "@/lib/localize";

export type SettingsMenuProps = {
  settings: ReturnType<typeof useDisplaySettings>;
  openSettings: () => void;
  showTutorial: () => void;
};

export function SettingsMenu({ settings, openSettings, showTutorial }: SettingsMenuProps) {
  const { animations, changeAnimations, perchOn, changePerchOn } = settings;
  const localize = useLocalized();
  return localize((
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="header-backup-button" aria-label="Settings" data-tour="settings">
          <Settings size={16} /> Settings
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="practice-word-menu">
        {/* Start after the menu has closed and returned focus to the gear button. */}
        <DropdownMenuItem onSelect={() => requestAnimationFrame(showTutorial)}>
          <GraduationCap /> Show tutorial
        </DropdownMenuItem>
        <DropdownMenuItem disabled={!animations} onSelect={() => changePerchOn(!perchOn)}>
          <Check style={{ visibility: perchOn ? "visible" : "hidden" }} /> Wursti jumps around
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => changeAnimations(!animations)}>
          <Check style={{ visibility: animations ? "visible" : "hidden" }} /> Animations
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={openSettings}>
          <SlidersHorizontal /> Other settings
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ));
}
