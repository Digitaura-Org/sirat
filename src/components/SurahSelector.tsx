import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { Surah, fetchSurahList } from "@/lib/quranApi";

interface SurahSelectorProps {
  selectedSurah: number;
  onSelect: (num: number) => void;
}

const SurahSelector = ({ selectedSurah, onSelect }: SurahSelectorProps) => {
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const selectedRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    fetchSurahList()
      .then(setSurahs)
      .finally(() => setLoading(false));
  }, []);

  const filtered = surahs.filter(
    (s) =>
      s.englishName.toLowerCase().includes(search.toLowerCase()) ||
      s.name.includes(search) ||
      s.number.toString() === search
  );

  const current = surahs.find((s) => s.number === selectedSurah);

  const goTo = (dir: -1 | 1) => {
    const next = selectedSurah + dir;
    if (next >= 1 && next <= 114) onSelect(next);
  };

  return (
    <div className="relative">
      {/* Current Surah Header */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => goTo(-1)}
          disabled={selectedSurah <= 1}
          className="p-2 rounded-lg bg-muted text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex-1 flex items-center justify-between px-4 py-3 rounded-lg bg-card border border-border hover:border-primary/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
              {selectedSurah}
            </span>
            <div className="text-left">
              <p className="font-semibold text-foreground text-sm">{current?.englishName}</p>
              <p className="text-xs text-muted-foreground">{current?.englishNameTranslation}</p>
            </div>
          </div>
          <span className="font-display text-xl text-accent">{current?.name}</span>
        </button>

        <button
          onClick={() => goTo(1)}
          disabled={selectedSurah >= 114}
          className="p-2 rounded-lg bg-muted text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute z-30 top-full mt-2 left-0 right-0 bg-card border border-border rounded-xl shadow-xl overflow-hidden"
          >
            <div className="p-3 border-b border-border">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search surah..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  autoFocus
                  className="w-full pl-9 pr-3 py-2 rounded-lg bg-muted text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
            <div className="max-h-64 overflow-y-auto">
              {loading ? (
                <div className="p-4 text-center text-muted-foreground text-sm">Loading...</div>
              ) : (
                filtered.map((s) => (
                  <button
                    key={s.number}
                    ref={s.number === selectedSurah ? selectedRef : undefined}
                    onClick={() => {
                      onSelect(s.number);
                      setIsOpen(false);
                      setSearch("");
                    }}
                    className={`w-full flex items-center justify-between px-4 py-2.5 text-left hover:bg-muted transition-colors ${
                      s.number === selectedSurah ? "bg-primary/10" : ""
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground">
                        {s.number}
                      </span>
                      <div>
                        <p className="text-sm font-medium text-foreground">{s.englishName}</p>
                        <p className="text-xs text-muted-foreground">
                          {s.numberOfAyahs} verses • {s.revelationType}
                        </p>
                      </div>
                    </div>
                    <span className="font-display text-lg text-accent">{s.name}</span>
                  </button>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Overlay to close */}
      {isOpen && <div className="fixed inset-0 z-20" onClick={() => setIsOpen(false)} />}
    </div>
  );
};

export default SurahSelector;
