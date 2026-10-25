import { RECITERS, Reciter } from "@/lib/quranApi";
import { Mic } from "lucide-react";

interface ReciterSelectorProps {
  selected: string;
  onSelect: (identifier: string) => void;
}

const ReciterSelector = ({ selected, onSelect }: ReciterSelectorProps) => {
  const current = RECITERS.find(r => r.identifier === selected);

  return (
    <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-card border border-border">
      <Mic className="w-5 h-5 text-accent shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-xs text-muted-foreground mb-1">Reciter / القارئ</p>
        <select
          value={selected}
          onChange={e => onSelect(e.target.value)}
          className="w-full bg-muted text-foreground text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary border-none"
        >
          {RECITERS.map(r => (
            <option key={r.identifier} value={r.identifier}>
              {r.englishName} — {r.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default ReciterSelector;
