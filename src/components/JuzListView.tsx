import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Loader2, BookOpen, Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import { fetchJuz } from "@/lib/quranApi";
import type { Ayah } from "@/lib/quranApi";

interface JuzListViewProps {
  onSelectSurah: (surahNumber: number) => void;
}

interface JuzAyah extends Ayah {
  surah: { number: number; name: string; englishName: string };
}

const JUZ_NAMES: Record<number, string> = {
  1: "Alif Lam Mim", 2: "Sayaqool", 3: "Tilkal Rusul", 4: "Lan Tanaloo",
  5: "Wal Muhsanat", 6: "La Yuhibbullah", 7: "Wa Iza Sami'oo",
  8: "Wa Lau Annana", 9: "Qalal Mala'u", 10: "Wa A'lamu",
  11: "Ya'taziroon", 12: "Wa Mamin Da'abba", 13: "Wa Ma Ubarri'u",
  14: "Rubama", 15: "Subhanallazi", 16: "Qal Alam",
  17: "Iqtaraba", 18: "Qad Aflaha", 19: "Wa Qalallazina",
  20: "A'man Khalaq", 21: "Utlu Ma Oohi", 22: "Wa Manyaqnut",
  23: "Wa Mali", 24: "Faman Azlam", 25: "Ilayhi Yuraddu",
  26: "Ha Mim", 27: "Qala Fama Khatbukum", 28: "Qad Sami'a",
  29: "Tabarakallazi", 30: "Amma Yatasa'aloon",
};

const JuzListView = ({ onSelectSurah }: JuzListViewProps) => {
  const { t } = useTranslation();
  const [expandedJuz, setExpandedJuz] = useState<number | null>(null);
  const [juzData, setJuzData] = useState<Record<number, JuzAyah[]>>({});
  const [loading, setLoading] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  const allJuz = useMemo(() => Array.from({ length: 30 }, (_, i) => i + 1), []);

  const filtered = useMemo(() => {
    if (!search.trim()) return allJuz;
    const q = search.toLowerCase().trim();
    return allJuz.filter(juz =>
      juz.toString() === q ||
      JUZ_NAMES[juz].toLowerCase().includes(q) ||
      `juz ${juz}`.includes(q)
    );
  }, [search, allJuz]);

  const handleExpand = async (juzNumber: number) => {
    if (expandedJuz === juzNumber) {
      setExpandedJuz(null);
      return;
    }
    setExpandedJuz(juzNumber);
    if (!juzData[juzNumber]) {
      setLoading(juzNumber);
      try {
        const data = await fetchJuz(juzNumber);
        setJuzData(prev => ({ ...prev, [juzNumber]: data.ayahs as JuzAyah[] }));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(null);
      }
    }
  };

  const getSurahsInJuz = (ayahs: JuzAyah[]) => {
    const map = new Map<number, { number: number; name: string; englishName: string; startAyah: number; endAyah: number }>();
    for (const a of ayahs) {
      const existing = map.get(a.surah.number);
      if (!existing) {
        map.set(a.surah.number, { ...a.surah, startAyah: a.numberInSurah, endAyah: a.numberInSurah });
      } else {
        existing.endAyah = a.numberInSurah;
      }
    }
    return Array.from(map.values());
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          placeholder={t("quranPage.searchJuz")}
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-card border border-border text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>
      <p className="text-sm text-muted-foreground">
        {filtered.length} / 30 {t("quranPage.juzLabel")}
      </p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map((juz) => (
          <motion.div
            key={juz}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(juz * 0.02, 0.5) }}
          >
            <button
              onClick={() => handleExpand(juz)}
              className={`w-full flex items-center gap-3 p-4 rounded-xl border transition-all text-left group ${
                expandedJuz === juz
                  ? "bg-primary/5 border-primary/40 shadow-md"
                  : "bg-card border-border hover:border-primary/30 hover:shadow-sm"
              }`}
            >
              <span className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">
                {juz}
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-foreground text-sm group-hover:text-primary transition-colors truncate">
                  {t("quranPage.juzLabel")} {juz}
                </p>
                <p className="text-xs text-muted-foreground truncate">{JUZ_NAMES[juz]}</p>
              </div>
              <BookOpen className="w-4 h-4 text-muted-foreground shrink-0" />
            </button>

            {expandedJuz === juz && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="mt-2 rounded-xl border border-border bg-card overflow-hidden"
              >
                {loading === juz ? (
                  <div className="flex items-center justify-center py-6 gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-primary" />
                    <span className="text-sm text-muted-foreground">{t("quranPage.loadingSurah")}</span>
                  </div>
                ) : juzData[juz] ? (
                  <div className="divide-y divide-border">
                    {getSurahsInJuz(juzData[juz]).map((s) => (
                      <button
                        key={s.number}
                        onClick={() => onSelectSurah(s.number)}
                        className="w-full flex items-center justify-between px-4 py-3 hover:bg-muted/50 transition-colors text-left"
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-7 h-7 rounded bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground">
                            {s.number}
                          </span>
                          <div>
                            <p className="text-sm font-medium text-foreground">{s.englishName}</p>
                            <p className="text-xs text-muted-foreground">
                              {t("quranPage.ayahs")} {s.startAyah}–{s.endAyah}
                            </p>
                          </div>
                        </div>
                        <span className="font-display text-base text-accent">{s.name}</span>
                      </button>
                    ))}
                  </div>
                ) : null}
              </motion.div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default JuzListView;
