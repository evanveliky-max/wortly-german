// The Category picker (word group), shown on the Practice and Word bank tabs (moved verbatim from app/page.tsx).
import { useContext, type Dispatch, type SetStateAction } from "react";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { ChevronDown, Check } from "lucide-react";
import { Command, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem } from "@/components/ui/command";
import { TOPICS, type VocabWord } from "@/app/word-data";
import { LocaleContext, localizeNode } from "@/lib/localize";

export type CategoryPickerProps = {
  categoryOpen: boolean;
  setCategoryOpen: Dispatch<SetStateAction<boolean>>;
  topic: string;
  topicWords: VocabWord[];
  selectTopic: (nextTopic: string) => void;
  topicCounts: Record<string, number>;
};

export function CategoryPicker({ categoryOpen, setCategoryOpen, topic, topicWords, selectTopic, topicCounts }: CategoryPickerProps) {
  const locale = useContext(LocaleContext);
  return localizeNode((
    <div className="category-picker-shell" data-tour="category">
      <div className="category-picker-label">
        <span className="eyebrow">Category</span>
        <small>Choose a word group</small>
      </div>
      <Popover open={categoryOpen} onOpenChange={setCategoryOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            className="category-picker-trigger"
            aria-label={`Category: ${topic}`}
          >
            <span className="category-picker-trigger-copy">
              <strong>{topic}</strong>
              <small>{topicWords.length} words</small>
            </span>
            <ChevronDown size={17} aria-hidden="true" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="category-picker-popover"
          onOpenAutoFocus={(event) => event.preventDefault()}
        >
          <Command>
            <CommandInput placeholder="Search categories" />
            <CommandList>
              <CommandEmpty>No categories found.</CommandEmpty>
              <CommandGroup heading="Categories">
                {TOPICS.map((t) => {
                  return (
                    <CommandItem
                      key={t}
                      value={t}
                      onSelect={() => selectTopic(t)}
                    >
                      <span className="category-picker-option-copy">
                        <strong>{t}</strong>
                        <small>{topicCounts[t] || 0} words</small>
                      </span>
                      <Check
                        size={16}
                        className={
                          topic === t
                            ? "category-picker-check"
                            : "category-picker-check is-hidden"
                        }
                        aria-hidden="true"
                      />
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  ), locale);
}
