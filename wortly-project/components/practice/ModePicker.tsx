// Choose a mode: Sort new words, Smart mix and the drills menu, plus the irregular-verbs switch (moved verbatim from app/page.tsx).
import { useContext } from "react";
import { Eye, Brain, MoreHorizontal, ChevronDown, Sparkles, BookOpen, Languages, Clock3 } from "lucide-react";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuLabel, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import type { Mode } from "@/app/types";
import { LocaleContext, localizeNode } from "@/lib/localize";

// The drills in the drills menu.
const DRILL_MODES = [
  { id: "meaning", name: "Meaning", note: "German → English", icon: Sparkles },
  { id: "recall", name: "Recall", note: "English → German", icon: BookOpen },
  { id: "forms", name: "Noun forms", note: "Article + plural", icon: BookOpen },
  { id: "conjugation", name: "Conjugation", note: "Present-tense forms", icon: Languages },
  { id: "past", name: "Past tense", note: "Perfekt + war / hatte", icon: Clock3 },
  { id: "separable", name: "Separable verbs", note: "Complete short sentences", icon: Languages },
] as const;

export type ModePickerProps = {
  mode: Exclude<Mode, "refresh">;
  chooseMode: (m: Mode) => void;
};

export function ModePicker({ mode, chooseMode }: ModePickerProps) {
  const activeDrill = DRILL_MODES.find(
    (m) => m.id === mode || (m.id === "conjugation" && mode === "conjugation_irregular"),
  );
  const locale = useContext(LocaleContext);
  return localizeNode((
    <aside>
      <span className="eyebrow">Choose a mode</span>
      <div className="practice-mode-list">
        {(
          [
            {
              id: "learn",
              name: "Sort new words",
              note: "Decide what to learn",
              icon: Eye,
            },
            {
              id: "smart",
              name: "Smart mix",
              note: "Adaptive practice",
              icon: Brain,
            },
          ] as const
        ).map((m) => (
          <button
            className={mode === m.id ? "selected" : ""}
            key={m.id}
            data-tour={`mode-${m.id}`}
            onClick={() => chooseMode(m.id)}
          >
            <m.icon size={18} />
            <span>
              <b>{m.name}</b>
              <small>{m.note}</small>
            </span>
          </button>
        ))}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className={activeDrill ? "selected" : ""} data-tour="drills">
              {activeDrill ? <activeDrill.icon size={18} /> : <MoreHorizontal size={18} />}
              <span>
                <b>{activeDrill ? (locale === "uk" && activeDrill.id === "separable" ? "Відокремлю\u00ADвані дієслова" : activeDrill.name) : "More drills"}</b>
                <small>{activeDrill ? activeDrill.note : "Choose an exercise"}</small>
              </span>
              <ChevronDown size={14} className="drill-chevron" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="practice-word-menu">
            <DropdownMenuLabel>Choose a drill</DropdownMenuLabel>
            {DRILL_MODES.map((m) => (
              <DropdownMenuItem key={m.id} onSelect={() => chooseMode(m.id)}>
                <m.icon /> {m.name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {(mode === "conjugation" || mode === "conjugation_irregular") && (
        <label className="irregular-filter">
          <input
            type="checkbox"
            checked={mode === "conjugation_irregular"}
            onChange={(e) => chooseMode(e.target.checked ? "conjugation_irregular" : "conjugation")}
          />
          Irregular forms only
        </label>
      )}
    </aside>
  ), locale);
}
