// The full pages opened from the gear menu in place of the tabs: Settings and Info. Not saved; Back returns to the same tab.
import { useState, type Dispatch, type SetStateAction } from "react";

export function useMenuPage(setTutorial: Dispatch<SetStateAction<"intro" | "tour" | null>>) {
  const [menuPage, setMenuPage] = useState<"settings" | "info" | null>(null);
  const openPage = (page: "settings" | "info") => {
    setMenuPage(page);
    window.scrollTo({ top: 0, behavior: "auto" });
  };
  const closePage = () => setMenuPage(null);
  const showTutorial = () => {
    setMenuPage(null);
    setTutorial("intro");
  };
  return { menuPage, openPage, closePage, showTutorial };
}
