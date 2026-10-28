import { RECITERS, getReciterLabel } from "@/lib/quranApi";
import { Mic } from "lucide-react";
import { useTranslation } from "react-i18next";

interface ReciterSelectorProps {
  selected: string;
  onSelect: (identifier: string) => void;
  compact?: boolean;
}

const ReciterSelector = ({ selected, onSelect, compact = false }: ReciterSelectorProps) => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language?.startsWith("ar");

  return (
    <div
      className={`flex items-center gap-3 ${
        compact ? "px-0 py-0" : "px-4 py-3 rounded-xl bg-card border border-border"
      }`}
    >
      {!compact && <Mic className="w-5 h-5 text-accent shrink-0" />}
      <div className="flex-1 min-w-0">
        <p className="text-xs text-muted-foreground mb-1">{t("quranPage.reciterLabel")}</p>
        <select
          value={selected}
          onChange={(e) => onSelect(e.target.value)}
          className="w-full bg-muted text-foreground text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary border-none"
          dir={isArabic ? "rtl" : "ltr"}
        >
          {RECITERS.map((r) => (
            <option key={r.identifier} value={r.identifier}>
              {getReciterLabel(r, !!isArabic)}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default ReciterSelector;
