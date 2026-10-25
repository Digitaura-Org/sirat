import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, BookOpen, Loader2, Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  HadithCollectionInfo,
  HadithItem,
  fetchHadithSection,
  getHadithSections,
  getSectionLabel,
  searchHadiths,
} from "@/lib/hadithApi";

interface HadithCollectionViewProps {
  collection: HadithCollectionInfo;
  onBack: () => void;
}

const HadithCollectionView = ({ collection, onBack }: HadithCollectionViewProps) => {
  const { t, i18n } = useTranslation();
  const sections = useMemo(() => getHadithSections(collection.key), [collection.key]);
  const isAr = i18n.language?.startsWith("ar");
  const [sectionId, setSectionId] = useState(sections[0]?.id ?? 1);
  const [hadiths, setHadiths] = useState<HadithItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchMode, setSearchMode] = useState(false);

  useEffect(() => {
    setSectionId(sections[0]?.id ?? 1);
    setQuery("");
    setSearchMode(false);
  }, [collection.key, sections]);

  useEffect(() => {
    if (searchMode) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchHadithSection(collection, sectionId)
      .then((items) => {
        if (!cancelled) setHadiths(items);
      })
      .catch((err) => {
        console.error(err);
        if (!cancelled) {
          setHadiths([]);
          setError(t("quranPage.hadithLoadError"));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [collection, sectionId, searchMode, t]);

  const currentSection = sections.find((s) => s.id === sectionId);

  const runSearch = async () => {
    if (!query.trim()) {
      setSearchMode(false);
      return;
    }
    setSearching(true);
    setSearchMode(true);
    setError(null);
    try {
      const results = await searchHadiths(collection.key, query.trim());
      setHadiths(results);
      if (!results.length) setError(t("quranPage.hadithNoResults"));
    } catch (err) {
      console.error(err);
      setHadiths([]);
      setError(t("quranPage.hadithLoadError"));
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-start gap-3">
        <Button variant="outline" size="icon" onClick={onBack} className="shrink-0 mt-1">
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div className="min-w-0">
          <p className="font-arabic text-lg text-accent/70 text-right" dir="rtl" lang="ar">
            {collection.arabic}
          </p>
          <h2 className="font-display text-2xl font-bold text-foreground">{collection.name}</h2>
          <p className="text-sm text-muted-foreground">
            {collection.compiler} · {collection.count} {t("quranPage.hadithCount")}
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 flex gap-2">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("quranPage.hadithSearchPlaceholder")}
            onKeyDown={(e) => e.key === "Enter" && runSearch()}
          />
          <Button onClick={runSearch} disabled={searching}>
            {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          </Button>
        </div>
        {!searchMode && (
          <Select value={String(sectionId)} onValueChange={(v) => setSectionId(Number(v))}>
            <SelectTrigger className="sm:w-[min(100%,360px)]">
              <SelectValue placeholder={t("quranPage.hadithSelectBook")} />
            </SelectTrigger>
            <SelectContent className="max-h-72 min-w-[var(--radix-select-trigger-width)]">
              {sections.map((s) => {
                const primary = isAr ? s.titleAr || s.titleEn : s.titleEn;
                const secondary = isAr ? s.titleEn : s.titleAr;
                return (
                  <SelectItem key={s.id} value={String(s.id)}>
                    <span className="inline-flex flex-col items-start gap-0.5 max-w-[320px]">
                      <span className={isAr ? "font-arabic" : undefined} dir={isAr ? "rtl" : "ltr"} lang={isAr ? "ar" : undefined}>
                        {s.id}. {primary}
                      </span>
                      {secondary ? (
                        <span
                          className={`text-[11px] text-muted-foreground ${!isAr ? "font-arabic" : ""}`}
                          dir={!isAr ? "rtl" : "ltr"}
                          lang={!isAr ? "ar" : undefined}
                        >
                          {secondary}
                        </span>
                      ) : null}
                    </span>
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        )}
      </div>

      {searchMode ? (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            {t("quranPage.hadithSearchResults", { count: hadiths.length, query })}
          </span>
          <button
            className="text-primary hover:underline"
            onClick={() => {
              setSearchMode(false);
              setQuery("");
            }}
          >
            {t("quranPage.hadithClearSearch")}
          </button>
        </div>
      ) : (
        currentSection && (
          <div className="flex items-start gap-2 text-sm text-muted-foreground">
            <BookOpen className="w-4 h-4 text-primary mt-0.5 shrink-0" />
            <div className="min-w-0">
              <p>
                {t("quranPage.hadithBook")} {currentSection.id}:{" "}
                {getSectionLabel(currentSection, i18n.language)}
              </p>
              {currentSection.first > 0 && (
                <p className="text-xs mt-0.5">
                  #{currentSection.first}–{currentSection.last}
                </p>
              )}
            </div>
          </div>
        )
      )}

      {loading || searching ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
          <p className="text-sm text-muted-foreground">{t("quranPage.hadithLoading")}</p>
        </div>
      ) : error && hadiths.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">{error}</div>
      ) : (
        <div className="space-y-4">
          {hadiths.map((h, i) => (
            <motion.article
              key={`${h.number}-${i}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.03, 0.4) }}
              className="islamic-card p-5"
            >
              <div className="flex items-center justify-between gap-3 mb-3">
                <span className="inline-flex items-center justify-center min-w-8 h-8 px-2 rounded-lg bg-primary/10 text-primary text-xs font-bold">
                  {h.number}
                </span>
                <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                  {h.grade && (
                    <span className="px-2 py-0.5 rounded-full bg-accent/15 text-accent font-medium">
                      {h.grade}
                    </span>
                  )}
                  {h.book > 0 && (
                    <span>
                      {t("quranPage.hadithBook")} {h.book} · #{h.hadithInBook}
                    </span>
                  )}
                </div>
              </div>

              {h.arabic && (
                <p
                  className="font-arabic text-xl md:text-2xl leading-loose text-foreground text-right mb-4"
                  dir="rtl"
                  lang="ar"
                >
                  {h.arabic}
                </p>
              )}

              <p className="text-sm md:text-base text-muted-foreground leading-relaxed border-t border-border pt-3">
                {h.english}
              </p>
            </motion.article>
          ))}
        </div>
      )}
    </div>
  );
};

export default HadithCollectionView;
