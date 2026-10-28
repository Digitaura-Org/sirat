import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Surah, fetchSurahList } from "@/lib/quranApi";

interface SurahSelectorProps {
  selectedSurah: number;
  onSelect: (num: number) => void;
}

const SurahSelector = ({ selectedSurah, onSelect }: SurahSelectorProps) => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language?.startsWith("ar");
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
      s.englishNameTranslation.toLowerCase().includes(search.toLowerCase()) ||
      s.name.includes(search) ||
      s.number.toString() === search
  );

  const current = surahs.find((s) => s.number === selectedSurah);

  const goTo = (dir: -1 | 1) => {
    const next = selectedSurah + dir;
    if (next >= 1 && next <= 114) onSelect(next);
  };

  const revelationLabel = (type: string) =>
    type === "Meccan" ? t("quranPage.meccan") : type === "Medinan" ? t("quranPage.medinan") : type;

  return (
    <div className="relative">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => goTo(-1)}
          disabled={selectedSurah <= 1}
          className="p-2 rounded-lg bg-muted text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors"
          aria-label={t("quranPage.prevSurah")}
        >
          <ChevronLeft className="w-5 h-5 rtl:rotate-180" />
        </button>

        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex-1 flex items-center justify-between px-3 py-2.5 rounded-lg bg-card border border-border hover:border-primary/50 transition-colors"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-xs shrink-0">
              {selectedSurah}
            </span>
            <div className="text-start min-w-0">
              {isArabic ? (
                <>
                  <p className="font-arabic font-semibold text-foreground text-sm truncate" dir="rtl" lang="ar">
                    {current?.name}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {current ? `${current.numberOfAyahs} ${t("quranPage.ayahs")}` : ""}
                  </p>
                </>
              ) : (
                <>
                  <p className="font-semibold text-foreground text-sm truncate">{current?.englishName}</p>
                  <p className="text-xs text-muted-foreground truncate">{current?.englishNameTranslation}</p>
                </>
              )}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => goTo(1)}
          disabled={selectedSurah >= 114}
          className="p-2 rounded-lg bg-muted text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors"
          aria-label={t("quranPage.nextSurah")}
        >
          <ChevronRight className="w-5 h-5 rtl:rotate-180" />
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute z-30 top-full mt-2 inset-x-0 bg-card border border-border rounded-xl shadow-xl overflow-hidden"
          >
            <div className="p-3 border-b border-border">
              <div className="relative">
                <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder={t("quranPage.searchSurahPlaceholder")}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  autoFocus
                  className="w-full ps-9 pe-3 py-2 rounded-lg bg-muted text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
            <div className="max-h-64 overflow-y-auto">
              {loading ? (
                <div className="p-4 text-center text-muted-foreground text-sm">{t("quranPage.loadingSurah")}</div>
              ) : (
                filtered.map((s) => (
                  <button
                    key={s.number}
                    type="button"
                    ref={s.number === selectedSurah ? selectedRef : undefined}
                    onClick={() => {
                      onSelect(s.number);
                      setIsOpen(false);
                      setSearch("");
                    }}
                    className={`w-full flex items-center justify-between px-4 py-2.5 text-start hover:bg-muted transition-colors ${
                      s.number === selectedSurah ? "bg-primary/10" : ""
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-7 h-7 rounded bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground shrink-0">
                        {s.number}
                      </span>
                      <div className="min-w-0">
                        {isArabic ? (
                          <>
                            <p className="text-sm font-medium text-foreground font-arabic truncate" dir="rtl" lang="ar">
                              {s.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {s.numberOfAyahs} {t("quranPage.ayahs")} • {revelationLabel(s.revelationType)}
                            </p>
                          </>
                        ) : (
                          <>
                            <p className="text-sm font-medium text-foreground truncate">{s.englishName}</p>
                            <p className="text-xs text-muted-foreground">
                              {s.numberOfAyahs} {t("quranPage.ayahs")} • {revelationLabel(s.revelationType)}
                            </p>
                          </>
                        )}
                      </div>
                    </div>
                    {!isArabic && (
                      <span className="font-display text-lg text-accent shrink-0 ms-2">{s.name}</span>
                    )}
                  </button>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {isOpen && <div className="fixed inset-0 z-20" onClick={() => setIsOpen(false)} />}
    </div>
  );
};

export default SurahSelector;
