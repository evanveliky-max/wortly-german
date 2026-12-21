// Word bank toolbar: search, status, kind and accuracy filters, Clear, Copy list (moved verbatim from app/page.tsx).
import { useContext } from "react";
import { Search, X, Copy } from "lucide-react";
import { WORD_BANK_BATCH } from "@/app/config";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Status } from "@/app/types";
import { WordKind } from "@/app/word-data";
import { kinds } from "@/lib/labels";
import { AccuracyRangeFilter } from "@/components/bank/AccuracyRangeFilter";
import { Button } from "@/components/ui/button";
import { LocaleContext, localizeNode } from "@/lib/localize";
import type { useWordBankFilters } from "@/hooks/use-word-bank-filters";

export type BankToolbarProps = {
  filters: ReturnType<typeof useWordBankFilters>;
  topic: string;
};

export function BankToolbar({ filters, topic }: BankToolbarProps) {
  const { filtered, search, setSearch, setVisibleWordCount, bankStatus, setBankStatus, bankKind, setBankKind, bankAccuracyMin, bankAccuracyMax, setBankAccuracyMin, setBankAccuracyMax, copyFiltered } = filters;
  const locale = useContext(LocaleContext);
  return localizeNode((
    <div className="bank-toolbar" data-tour="bank-toolbar" data-perch-home>
      <div>
        <span className="eyebrow">{topic}</span>
        <h2>{filtered.length} matching words</h2>
      </div>
      <label>
        <Search size={17} />
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setVisibleWordCount(WORD_BANK_BATCH);
          }}
          placeholder="Search word, meaning, or example"
        />
      </label>
      <Select
        value={bankStatus}
        onValueChange={(value) => {
          setBankStatus(value as Status | "all");
          setVisibleWordCount(WORD_BANK_BATCH);
        }}
      >
        <SelectTrigger
          className="bank-filter"
          aria-label="Filter word bank by status"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All statuses</SelectItem>
          <SelectItem value="new">New</SelectItem>
          <SelectItem value="learning">Learning</SelectItem>
          <SelectItem value="needs">Needs practice</SelectItem>
          <SelectItem value="known">Known</SelectItem>
        </SelectContent>
      </Select>
      <Select
        value={bankKind}
        onValueChange={(value) => {
          setBankKind(value as WordKind | "all");
          setVisibleWordCount(WORD_BANK_BATCH);
        }}
      >
        <SelectTrigger
          className="bank-filter"
          aria-label="Filter word bank by type"
        >
          <SelectValue placeholder="All types" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All types</SelectItem>
          {kinds.map((kind) => (
            <SelectItem value={kind.value} key={kind.value}>
              {kind.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <AccuracyRangeFilter
        key={`${bankAccuracyMin}-${bankAccuracyMax}`}
        min={bankAccuracyMin}
        max={bankAccuracyMax}
        onCommit={(min, max) => {
          setBankAccuracyMin(min);
          setBankAccuracyMax(max);
          setVisibleWordCount(WORD_BANK_BATCH);
        }}
      />
      {(search || bankStatus !== "all" || bankKind !== "all" || bankAccuracyMin !== 0 || bankAccuracyMax !== 100) && (
        <Button
          variant="ghost"
          className="clear-bank-filters"
          onClick={() => {
            setSearch("");
            setBankStatus("all");
            setBankKind("all");
            setBankAccuracyMin(0);
            setBankAccuracyMax(100);
            setVisibleWordCount(WORD_BANK_BATCH);
          }}
        >
          <X size={15} /> Clear filters
        </Button>
      )}
      <Button variant="outline" onClick={copyFiltered}>
        <Copy size={16} />
        Copy list ({filtered.length})
      </Button>
    </div>
  ), locale);
}
