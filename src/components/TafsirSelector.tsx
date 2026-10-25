import { TAFSIR_EDITIONS } from "@/lib/quranApi";
import { BookText } from "lucide-react";

interface TafsirSelectorProps {
  selected: string;
  onSelect: (identifier: string) => void;
}

const TafsirSelector = ({ selected, onSelect }: TafsirSelectorProps) => {
  return (
    <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-card border border-border">
      <BookText className="w-5 h-5 text-accent shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-xs text-muted-foreground mb-1">Translation / الترجمة</p>
        <select
          value={selected}
          onChange={e => onSelect(e.target.value)}
          className="w-full bg-muted text-foreground text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary border-none"
        >
          {TAFSIR_EDITIONS.map(t => (
            <option key={t.identifier} value={t.identifier}>
              {t.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default TafsirSelector;
