import { useEffect, useMemo } from "react";
import { getEditionsForLanguage } from "@/lib/quranApi";
import { BookText } from "lucide-react";
import { useTranslation } from "react-i18next";

interface TafsirSelectorProps {
  selected: string;
  onSelect: (identifier: string) => void;
  compact?: boolean;
}

const TafsirSelector = ({ selected, onSelect, compact = false }: TafsirSelectorProps) => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language?.startsWith("ar");
  const lang = isArabic ? "ar" : "en";
  const editions = useMemo(() => getEditionsForLanguage(lang), [lang]);

  useEffect(() => {
    if (!editions.some((e) => e.identifier === selected) && editions[0]) {
      onSelect(editions[0].identifier);
    }
  }, [editions, selected, onSelect]);

  return (
    <div
      className={`flex items-center gap-3 ${
        compact ? "px-0 py-0" : "px-4 py-3 rounded-xl bg-card border border-border"
      }`}
    >
      {!compact && <BookText className="w-5 h-5 text-accent shrink-0" />}
      <div className="flex-1 min-w-0">
        <p className="text-xs text-muted-foreground mb-1">{t("quranPage.translationLabel")}</p>
        <select
          value={editions.some((e) => e.identifier === selected) ? selected : editions[0]?.identifier}
          onChange={(e) => onSelect(e.target.value)}
          className="w-full bg-muted text-foreground text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary border-none"
          dir={isArabic ? "rtl" : "ltr"}
        >
          {editions.map((ed) => (
            <option key={ed.identifier} value={ed.identifier}>
              {isArabic ? ed.nameAr : ed.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default TafsirSelector;
