import { useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { Search, Loader2, ArrowRight, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { searchQuran, SearchResult } from "@/lib/quranApi";

interface QuranSearchViewProps {
  onSelectAyah: (surahNumber: number, ayahNumber: number) => void;
  /** The reader's translation; English searches use it so results match what opens. */
  translationEdition?: string;
  /** Run this search on first render (from the global search box). */
  initialQuery?: string;
}

const isArabic = (text: string) => /[\u0600-\u06FF]/.test(text);

const QuranSearchView = ({ onSelectAyah, translationEdition, initialQuery = "" }: QuranSearchViewProps) => {
  const { t, i18n } = useTranslation();
  const uiArabic = i18n.language?.startsWith("ar");
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [searchLang, setSearchLang] = useState<"auto" | "en" | "ar">("auto");

  const english = translationEdition?.startsWith("en.") ? translationEdition : "en.sahih";
  const getEdition = (q: string) => {
    if (searchLang === "ar") return "quran-uthmani";
    if (searchLang === "en") return english;
    if (isArabic(q)) return "quran-uthmani";
    return uiArabic ? "ar.muyassar" : english;
  };

  const handleSearch = useCallback(async () => {
    const q = query.trim();
    if (!q || q.length < 2) return;
    setLoading(true);
    setSearched(true);
    try {
      const data = await searchQuran(q, getEdition(q));
      setResults(data);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, searchLang, english]);

  useEffect(() => {
    if (initialQuery.trim().length >= 2) void handleSearch();
    // Run once for the query that came in the URL.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearch();
  };

  const highlightMatch = (text: string, keyword: string) => {
    const idx = text.toLowerCase().indexOf(keyword.toLowerCase());
    if (idx === -1) return text;
    return (
      <>
        {text.slice(0, idx)}
        <mark className="bg-primary/20 text-primary font-semibold rounded px-0.5">{text.slice(idx, idx + keyword.length)}</mark>
        {text.slice(idx + keyword.length)}
      </>
    );
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder={t("quranPage.searchPlaceholder")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            className="w-full ps-9 pe-9 py-2.5 rounded-xl bg-card border border-border text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
          {query && (
            <button
              type="button"
              onClick={() => { setQuery(""); setResults([]); setSearched(false); }}
              className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <button
          onClick={handleSearch}
          disabled={loading || query.trim().length < 2}
          className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-medium text-sm hover:bg-primary/90 disabled:opacity-50 transition-all"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : t("quranPage.searchBtn")}
        </button>
      </div>

      {/* Language toggle */}
      <div className="flex items-center gap-2">
        {(["auto", "en", "ar"] as const).map((lang) => (
          <button
            key={lang}
            onClick={() => setSearchLang(lang)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              searchLang === lang
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            {lang === "auto"
              ? t("quranPage.searchAuto")
              : lang === "en"
                ? t("quranPage.searchLangEn")
                : t("quranPage.searchLangAr")}
          </button>
        ))}
        <span className="text-xs text-muted-foreground ms-1">{t("quranPage.searchHint")}</span>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-16 gap-2">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
          <span className="text-sm text-muted-foreground">{t("quranPage.searching")}</span>
        </div>
      )}

      {!loading && searched && results.length === 0 && (
        <div className="text-center py-16">
          <Search className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground font-medium">{t("quranPage.noResults")}</p>
          <p className="text-xs text-muted-foreground/70 mt-1">{t("quranPage.noResultsHint")}</p>
        </div>
      )}

      {!loading && results.length > 0 && (
        <>
          <p className="text-sm text-muted-foreground">
            {results.length} {t("quranPage.resultsFound")}
          </p>
          <div className="space-y-3">
            {results.map((r, i) => (
              <motion.button
                key={`${r.surah.number}-${r.numberInSurah}-${i}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i * 0.03, 0.3) }}
                onClick={() => onSelectAyah(r.surah.number, r.numberInSurah)}
                className="w-full rounded-xl border border-border bg-card p-4 hover:border-primary/30 hover:shadow-sm transition-all text-start group"
              >
                <div className="flex items-center justify-between mb-2 gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-xs shrink-0">
                      {r.numberInSurah}
                    </span>
                    <div className="min-w-0">
                      {uiArabic ? (
                        <p
                          className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors font-arabic truncate"
                          dir="rtl"
                          lang="ar"
                        >
                          {r.surah.name}
                        </p>
                      ) : (
                        <>
                          <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                            {r.surah.englishName}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {r.surah.englishNameTranslation}
                          </p>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {!uiArabic && (
                      <span className="font-display text-base text-accent">{r.surah.name}</span>
                    )}
                    <ArrowRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity rtl:rotate-180" />
                  </div>
                </div>
                <p
                  className={`text-sm leading-relaxed ${
                    isArabic(r.text)
                      ? "font-display text-xl text-foreground text-right"
                      : "text-muted-foreground"
                  }`}
                  dir={isArabic(r.text) ? "rtl" : "ltr"}
                  lang={isArabic(r.text) ? "ar" : "en"}
                >
                  {highlightMatch(r.text, query.trim())}
                </p>
              </motion.button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default QuranSearchView;
