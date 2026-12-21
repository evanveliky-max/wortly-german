// Word bank filter by accuracy range (moved from app/page.tsx).
import { useContext, useState } from "react";
import { LocaleContext, localizeNode } from "@/lib/localize";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { SlidersHorizontal } from "lucide-react";
import { Slider } from "@/components/ui/slider";

export function AccuracyRangeFilter({
  min,
  max,
  onCommit,
}: {
  min: number;
  max: number;
  onCommit: (min: number, max: number) => void;
}) {
  const locale = useContext(LocaleContext);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<[number, number]>([min, max]);
  const active = min !== 0 || max !== 100;
  return localizeNode((
    <Popover
      open={open}
      onOpenChange={(nextOpen) => {
        if (nextOpen) setDraft([min, max]);
        setOpen(nextOpen);
      }}
    >
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="accuracy-filter-trigger"
          aria-label="Filter word bank by accuracy"
        >
          <SlidersHorizontal size={16} />
          {active ? `${min}%–${max}%` : "Accuracy"}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="accuracy-filter-popover" align="end">
        <div className="accuracy-filter-head">
          <span>Accuracy range</span>
          <strong>{draft[0]}%–{draft[1]}%</strong>
        </div>
        <Slider
          className="accuracy-range-slider"
          min={0}
          max={100}
          step={1}
          value={draft}
          onValueChange={(value) => setDraft(value as [number, number])}
          aria-label="Choose minimum and maximum accuracy"
        />
        <div className="accuracy-filter-scale"><span>0%</span><span>100%</span></div>
        <Button
          type="button"
          className="accuracy-filter-apply"
          onClick={() => {
            onCommit(draft[0], draft[1]);
            setOpen(false);
          }}
        >
          Apply
        </Button>
      </PopoverContent>
    </Popover>
  ), locale);
}
