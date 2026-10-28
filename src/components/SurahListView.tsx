import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Search, MapPin } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Surah, fetchSurahList } from "@/lib/quranApi";

interface SurahListViewProps {
  onSelect: (surahNumber: number) => void;
}

const SurahListView = ({ onSelect }: SurahListViewProps) => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language?.startsWith("ar");
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "Meccan" | "Medinan">("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSurahList()
      .then(setSurahs)
      .finally(() => setLoading(false));
  }, []);

  const filtered = surahs.filter((s) => {
    const matchesSearch =
      s.englishName.toLowerCase().includes(search.toLowerCase()) ||
      s.englishNameTranslation.toLowerCase().includes(search.toLowerCase()) ||
      s.name.includes(search) ||
      s.number.toString() === search;
    const matchesFilter = filter === "all" || s.revelationType === filter;
    return matchesSearch && matchesFilter;
  });

  const revelationLabel = (type: string) =>
    type === "Meccan" ? t("quranPage.meccan") : type === "Medinan" ? t("quranPage.medinan") : type;

  const filters = [
    { id: "all" as const, label: t("quranPage.filterAll") },
    { id: "Meccan" as const, label: t("quranPage.meccan") },
    { id: "Medinan" as const, label: t("quranPage.medinan") },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder={t("quranPage.searchSurahPlaceholder")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full ps-9 pe-3 py-2.5 rounded-xl bg-card border border-border text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <div className="flex gap-2">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                filter === f.id
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <p className="text-sm text-muted-foreground">
        {filtered.length} {t("quranPage.surahCount")}
      </p>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="h-24 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((s, i) => (
            <motion.button
              key={s.number}
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.02, 0.4) }}
              onClick={() => onSelect(s.number)}
              className="flex items-center gap-3 p-4 rounded-xl bg-card border border-border hover:border-primary/40 hover:shadow-md transition-all text-start group"
            >
              <span className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">
                {s.number}
              </span>
              <div className="flex-1 min-w-0">
                {isArabic ? (
                  <>
                    <p
                      className="font-arabic font-semibold text-foreground text-base group-hover:text-primary transition-colors truncate"
                      dir="rtl"
                      lang="ar"
                    >
                      {s.name}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {s.numberOfAyahs} {t("quranPage.ayahs")}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-semibold text-foreground text-sm group-hover:text-primary transition-colors truncate">
                      {s.englishName}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {s.englishNameTranslation} • {s.numberOfAyahs} {t("quranPage.ayahs")}
                    </p>
                  </>
                )}
              </div>
              <div className="text-end shrink-0">
                {!isArabic && (
                  <p className="font-display text-lg text-accent leading-tight">{s.name}</p>
                )}
                <p className="text-[10px] text-muted-foreground flex items-center gap-0.5 justify-end">
                  <MapPin className="w-2.5 h-2.5" />
                  {revelationLabel(s.revelationType)}
                </p>
              </div>
            </motion.button>
          ))}
        </div>
      )}
    </div>
  );
};

export default SurahListView;
