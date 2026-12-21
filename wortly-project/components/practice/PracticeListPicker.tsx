// Practice list (Learning, Needs practice, Known, New, Priority) for Smart mix and the drills (moved verbatim from app/page.tsx).
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import type { Status } from "@/app/types";
import { useLocalized } from "@/lib/localize";

export type PracticeListPickerProps = {
  focus: Status | "priority";
  chooseFocus: (nextFocus: Status | "priority") => void;
};

export function PracticeListPicker({ focus, chooseFocus }: PracticeListPickerProps) {
  const localize = useLocalized();
  return localize((
    <div className="practice-focus-control">
      <span>Practice list</span>
      {(
        <Select
          value={focus}
          onValueChange={(v) => chooseFocus(v as typeof focus)}
        >
          <SelectTrigger className="focus-status-select">
            <SelectValue />
          </SelectTrigger>
          <SelectContent
            className="focus-status-menu"
            position="popper"
            align="start"
          >
            <SelectItem className="focus-status-item status-learning" value="learning">
              <span className="status-dot" /> Learning
            </SelectItem>
            <SelectItem className="focus-status-item status-needs" value="needs">
              <span className="status-dot" /> Needs practice
            </SelectItem>
            <SelectItem className="focus-status-item status-known" value="known">
              <span className="status-dot" /> Known
            </SelectItem>
          </SelectContent>
        </Select>
      )}
    </div>
  ));
}
