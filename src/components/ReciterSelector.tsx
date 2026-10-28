import { useMemo, useState } from "react";
import { RECITERS, getReciterLabel } from "@/lib/quranApi";
import { Check, ChevronsUpDown, Mic, Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface ReciterSelectorProps {
  selected: string;
  onSelect: (identifier: string) => void;
  compact?: boolean;
  /** Standalone toolbar button (visible outside settings). */
  toolbar?: boolean;
}

const ReciterSelector = ({
  selected,
  onSelect,
  compact = false,
  toolbar = false,
}: ReciterSelectorProps) => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language?.startsWith("ar");
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const selectedReciter = RECITERS.find((r) => r.identifier === selected) ?? RECITERS[0];
  const selectedLabel = getReciterLabel(selectedReciter, !!isArabic);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return RECITERS;
    return RECITERS.filter((r) => {
      const ar = r.name.toLowerCase();
      const en = r.englishName.toLowerCase();
      return ar.includes(q) || en.includes(q);
    });
  }, [query]);

  const list = (
    <>
      <div className="flex items-center gap-2 border-b border-border px-3 py-2">
        <Search className="w-4 h-4 shrink-0 text-muted-foreground" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("quranPage.searchReciter")}
          className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          autoFocus
        />
      </div>
      <ul className="max-h-64 overflow-y-auto py-1" role="listbox">
        {filtered.length === 0 && (
          <li className="px-3 py-4 text-center text-sm text-muted-foreground">
            {t("quranPage.noResults")}
          </li>
        )}
        {filtered.map((r) => {
          const label = getReciterLabel(r, !!isArabic);
          const isSelected = r.identifier === selected;
          return (
            <li key={r.identifier}>
              <button
                type="button"
                role="option"
                aria-selected={isSelected}
                className={cn(
                  "w-full flex items-center gap-2 px-3 py-2.5 text-sm text-start",
                  "hover:bg-muted/80 transition-colors",
                  isSelected && "bg-muted font-medium",
                )}
                onClick={() => {
                  onSelect(r.identifier);
                  setOpen(false);
                  setQuery("");
                }}
              >
                <Check
                  className={cn(
                    "w-4 h-4 shrink-0 text-primary",
                    isSelected ? "opacity-100" : "opacity-0",
                  )}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{label}</span>
                  <span className="block truncate text-[11px] text-muted-foreground font-normal">
                    {isArabic ? r.englishName : r.name}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );

  if (toolbar) {
    return (
      <Popover
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setQuery("");
        }}
      >
        <PopoverTrigger asChild>
          <button
            type="button"
            className={cn(
              "flex h-11 w-full items-center gap-2 rounded-lg border border-input",
              "bg-background px-3 text-sm shadow-sm hover:bg-accent hover:text-accent-foreground",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            )}
            dir={isArabic ? "rtl" : "ltr"}
            aria-label={t("quranPage.chooseReciter")}
          >
            <Mic className="h-4 w-4 shrink-0 text-accent" />
            <span className="min-w-0 flex-1 text-start">
              <span className="block text-[10px] leading-tight text-muted-foreground">
                {t("quranPage.chooseReciter")}
              </span>
              <span className="block truncate font-medium leading-tight">{selectedLabel}</span>
            </span>
            <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 opacity-50" />
          </button>
        </PopoverTrigger>
        <PopoverContent
          className="w-[var(--radix-popover-trigger-width)] p-0"
          align="start"
          dir={isArabic ? "rtl" : "ltr"}
        >
          {list}
        </PopoverContent>
      </Popover>
    );
  }

  return (
    <div
      className={`flex items-center gap-3 ${
        compact ? "px-0 py-0" : "px-4 py-3 rounded-xl bg-card border border-border"
      }`}
    >
      {!compact && <Mic className="w-5 h-5 text-accent shrink-0" />}
      <div className="flex-1 min-w-0">
        {!compact && (
          <p className="text-xs text-muted-foreground mb-1">{t("quranPage.reciterLabel")}</p>
        )}
        <Popover
          open={open}
          onOpenChange={(next) => {
            setOpen(next);
            if (!next) setQuery("");
          }}
        >
          <PopoverTrigger asChild>
            <button
              type="button"
              className={cn(
                "w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm",
                "bg-muted text-foreground focus:outline-none focus:ring-2 focus:ring-primary",
                "hover:bg-muted/80 transition-colors",
              )}
              dir={isArabic ? "rtl" : "ltr"}
              aria-label={t("quranPage.reciterLabel")}
            >
              <span className="truncate text-start">{selectedLabel}</span>
              <ChevronsUpDown className="w-4 h-4 shrink-0 opacity-60" />
            </button>
          </PopoverTrigger>
          <PopoverContent
            className="w-[var(--radix-popover-trigger-width)] min-w-[240px] p-0"
            align="start"
            dir={isArabic ? "rtl" : "ltr"}
          >
            {list}
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
};

export default ReciterSelector;
