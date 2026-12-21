// The Settings menu in the header: language, Animations, Wursti, tutorial, backup (moved verbatim from app/page.tsx).
import { useContext, type Dispatch, type SetStateAction, type RefObject } from "react";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuLabel, DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Settings, Check, GraduationCap, Download, Upload } from "lucide-react";
import { LocaleContext, localizeNode } from "@/lib/localize";
import { downloadBackup } from "@/lib/backup-file";
import { STORAGE_KEYS } from "@/lib/storage-keys";

export type SettingsMenuProps = {
  changeLocale: (selected: "en" | "uk") => void;
  animations: boolean;
  setAnimations: Dispatch<SetStateAction<boolean>>;
  perchOn: boolean;
  setPerchOn: Dispatch<SetStateAction<boolean>>;
  sessionOpen: boolean;
  setTutorial: Dispatch<SetStateAction<"intro" | "tour" | null>>;
  backupInputRef: RefObject<HTMLInputElement | null>;
};

export function SettingsMenu({ changeLocale, animations, setAnimations, perchOn, setPerchOn, sessionOpen, setTutorial, backupInputRef }: SettingsMenuProps) {
  const locale = useContext(LocaleContext);
  return localizeNode((
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          className="header-backup-button"
          aria-label="Settings"
          data-tour="settings"
        >
          <Settings size={16} /> Settings
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="practice-word-menu">
        <DropdownMenuLabel>Language</DropdownMenuLabel>
        <DropdownMenuItem onSelect={() => changeLocale("en")}>
          <Check style={{ visibility: locale === "en" ? "visible" : "hidden" }} /> English
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => changeLocale("uk")}>
          <Check style={{ visibility: locale === "uk" ? "visible" : "hidden" }} /> Українська
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() => {
            const next = !animations;
            setAnimations(next);
            try { localStorage.setItem(STORAGE_KEYS.fx, next ? "on" : "off"); } catch {}
          }}
        >
          <Check style={{ visibility: animations ? "visible" : "hidden" }} /> Animations
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={!animations}
          onSelect={() => {
            const next = !perchOn;
            setPerchOn(next);
            try { localStorage.setItem(STORAGE_KEYS.perch, next ? "on" : "off"); } catch {}
          }}
        >
          <Check style={{ visibility: perchOn ? "visible" : "hidden" }} /> Wursti jumps around
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={() => {
            // Start after the menu has closed and returned focus to the gear button.
            if (sessionOpen) return;
            requestAnimationFrame(() => setTutorial("intro"));
          }}
        >
          <GraduationCap /> Show tutorial
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Data safety</DropdownMenuLabel>
        <DropdownMenuItem onSelect={() => downloadBackup(locale)}>
          <Download /> Download backup
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => backupInputRef.current?.click()}>
          <Upload /> Restore backup
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ), locale);
}
