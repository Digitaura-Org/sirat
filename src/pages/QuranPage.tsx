import { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { BookMarked, BookOpen, Loader2, List, Bookmark, Trash2, Layers, PlayCircle, Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import Layout from "@/components/Layout";
import IslamicHeader from "@/components/IslamicHeader";
import SurahSelector from "@/components/SurahSelector";
import AudioControls from "@/components/AudioControls";
import AyahCard from "@/components/AyahCard";
import ReciterSelector from "@/components/ReciterSelector";
import TafsirSelector from "@/components/TafsirSelector";
import SurahListView from "@/components/SurahListView";
import JuzListView from "@/components/JuzListView";
import QuranSearchView from "@/components/QuranSearchView";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import { useAyahBookmarks } from "@/hooks/useAyahBookmarks";
import { useReadingProgress } from "@/hooks/useReadingProgress";
import { RECITERS, SurahData, TranslationAyah, fetchSurah, fetchTranslation } from "@/lib/quranApi";
import { HADITH_COLLECTIONS, HadithCollectionInfo } from "@/lib/hadithApi";
import HadithCollectionView from "@/components/HadithCollectionView";

interface AyahListProps {
  surahData: SurahData;
  translations: TranslationAyah[];
  selectedSurah: number;
  currentAyah: number;
  isBookmarked: (surah: number, ayah: number) => boolean;
  playAyah: (i: number) => void;
  toggleBookmark: (b: any) => void;
  saveProgress: (data: { surahNumber: number; surahName: string; surahEnglishName: string; ayahNumber: number }) => void;
}

const AyahList = ({ surahData, translations, selectedSurah, currentAyah, isBookmarked, playAyah, toggleBookmark, saveProgress }: AyahListProps) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter(e => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          const ayahNum = Number(visible[0].target.getAttribute("data-ayah"));
          if (ayahNum) {
            saveProgress({
              surahNumber: selectedSurah,
              surahName: surahData.name,
              surahEnglishName: surahData.englishName,
              ayahNumber: ayahNum,
            });
          }
        }
      },
      { root: null, threshold: 0.5 }
    );

    const cards = container.querySelectorAll("[data-ayah]");
    cards.forEach(c => observer.observe(c));
    return () => observer.disconnect();
  }, [surahData, selectedSurah, saveProgress]);

  return (
    <div className="space-y-4" ref={containerRef}>
      {surahData.ayahs.map((ayah, i) => (
        <div key={ayah.number} data-ayah={ayah.numberInSurah}>
          <AyahCard
            ayah={ayah}
            translation={translations[i]}
            index={i}
            isActive={currentAyah === i}
            isBookmarked={isBookmarked(selectedSurah, ayah.numberInSurah)}
            surahName={surahData.englishName}
            chapterNumber={selectedSurah}
            onPlay={() => playAyah(i)}
            onToggleBookmark={() =>
              toggleBookmark({
                surahNumber: selectedSurah,
                surahName: surahData.name,
                surahEnglishName: surahData.englishName,
                ayahNumberInSurah: ayah.numberInSurah,
                ayahText: ayah.text,
                translationText: translations[i]?.text,
              })
            }
          />
        </div>
      ))}
    </div>
  );
};

const QuranPage = () => {
  const [tab, setTab] = useState<"quran" | "hadith" | "surahList" | "juzList" | "saved" | "search">("quran");
  const [selectedSurah, setSelectedSurah] = useState(1);
  const [surahData, setSurahData] = useState<SurahData | null>(null);
  const [translations, setTranslations] = useState<TranslationAyah[]>([]);
  const [loading, setLoading] = useState(false);
  const [reciter, setReciter] = useState("ar.alafasy");
  const [tafsirEdition, setTafsirEdition] = useState("en.asad");
  const [selectedHadith, setSelectedHadith] = useState<HadithCollectionInfo | null>(null);
  const { t } = useTranslation();

  const { currentAyah, isPlaying, progress, playAyah, togglePlay, stop } = useAudioPlayer(
    surahData?.ayahs ?? []
  );

  const { bookmarks, isBookmarked, toggleBookmark, clearAll } = useAyahBookmarks();
  const { progress: readingProgress, saveProgress, clearProgress } = useReadingProgress();

  useEffect(() => {
    if (tab !== "quran") return;
    let cancelled = false;
    setLoading(true);
    stop();
    Promise.all([fetchSurah(selectedSurah, reciter), fetchTranslation(selectedSurah, tafsirEdition)])
      .then(([surah, trans]) => {
        if (cancelled) return;
        setSurahData(surah);
        setTranslations(trans);
      })
      .catch((error) => {
        if (!cancelled) console.error(error);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedSurah, tab, reciter, tafsirEdition, stop]);

  const handleSurahFromList = (num: number) => {
    setSelectedSurah(num);
    setTab("quran");
  };

  const goToBookmarkedAyah = (surahNumber: number) => {
    setSelectedSurah(surahNumber);
    setTab("quran");
  };

  return (
    <Layout>
      <section className="py-8 md:py-16 islamic-pattern min-h-screen">
        <div className="container mx-auto px-4">
          <IslamicHeader
            title={t("quranPage.title")}
            subtitle={t("quranPage.subtitle")}
            arabicText="كِتَابٌ أَنزَلْنَاهُ إِلَيْكَ مُبَارَكٌ"
            className="mb-8"
          />

          {/* Continue Reading Banner */}
          {readingProgress && tab !== "quran" && (
            <motion.button
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={() => {
                setSelectedSurah(readingProgress.surahNumber);
                setTab("quran");
              }}
              className="w-full max-w-xl mx-auto mb-6 flex items-center gap-3 px-5 py-3 rounded-xl bg-primary/10 border border-primary/20 hover:border-primary/40 hover:bg-primary/15 transition-all text-left group"
            >
              <PlayCircle className="w-8 h-8 text-primary shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                  {t("quranPage.continueReading")}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {readingProgress.surahEnglishName} — {t("quranPage.ayahs")} {readingProgress.ayahNumber}
                </p>
              </div>
              <span className="font-display text-lg text-accent shrink-0">{readingProgress.surahName}</span>
            </motion.button>
          )}

          {/* Tabs */}
          <div className="flex justify-center gap-2 mb-8 flex-wrap">
            <button
              onClick={() => setTab("surahList")}
              className={`px-5 py-2.5 rounded-lg font-medium transition-all text-sm ${
                tab === "surahList" ? "bg-primary text-primary-foreground shadow-md" : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              <List className="w-4 h-4 inline me-1.5" />{t("quranPage.surahListTab")}
            </button>
            <button
              onClick={() => setTab("juzList")}
              className={`px-5 py-2.5 rounded-lg font-medium transition-all text-sm ${
                tab === "juzList" ? "bg-primary text-primary-foreground shadow-md" : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              <Layers className="w-4 h-4 inline me-1.5" />{t("quranPage.juzTab")}
            </button>
            <button
              onClick={() => setTab("quran")}
              className={`px-5 py-2.5 rounded-lg font-medium transition-all text-sm ${
                tab === "quran" ? "bg-primary text-primary-foreground shadow-md" : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              <BookOpen className="w-4 h-4 inline me-1.5" />{t("quranPage.quranTab")}
            </button>
            <button
              onClick={() => setTab("saved")}
              className={`px-5 py-2.5 rounded-lg font-medium transition-all text-sm relative ${
                tab === "saved" ? "bg-primary text-primary-foreground shadow-md" : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              <Bookmark className="w-4 h-4 inline me-1.5" />{t("quranPage.savedTab")}
              {bookmarks.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-accent text-accent-foreground text-[10px] font-bold flex items-center justify-center">
                  {bookmarks.length}
                </span>
              )}
            </button>
            <button
              onClick={() => {
                setTab("hadith");
                setSelectedHadith(null);
              }}
              className={`px-5 py-2.5 rounded-lg font-medium transition-all text-sm ${
                tab === "hadith" ? "bg-primary text-primary-foreground shadow-md" : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              <BookMarked className="w-4 h-4 inline me-1.5" />{t("quranPage.hadithTab")}
            </button>
            <button
              onClick={() => setTab("search")}
              className={`px-5 py-2.5 rounded-lg font-medium transition-all text-sm ${
                tab === "search" ? "bg-primary text-primary-foreground shadow-md" : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              <Search className="w-4 h-4 inline me-1.5" />{t("quranPage.searchTab")}
            </button>
          </div>

          {/* Surah List Tab */}
          {tab === "surahList" && <SurahListView onSelect={handleSurahFromList} />}

          {/* Juz List Tab */}
          {tab === "juzList" && <JuzListView onSelectSurah={handleSurahFromList} />}

          {/* Search Tab */}
          {tab === "search" && <QuranSearchView onSelectSurah={handleSurahFromList} />}

          {/* Saved Ayahs Tab */}
          {tab === "saved" && (
            <div className="max-w-3xl mx-auto space-y-4">
              {bookmarks.length === 0 ? (
                <div className="text-center py-20">
                  <Bookmark className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
                  <p className="text-muted-foreground font-medium">{t("quranPage.noSavedAyahs")}</p>
                  <p className="text-sm text-muted-foreground/70 mt-1">{t("quranPage.noSavedAyahsHint")}</p>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">
                      {bookmarks.length} {t("quranPage.savedAyahs")}
                    </p>
                    <button
                      onClick={clearAll}
                      className="text-xs text-destructive hover:text-destructive/80 flex items-center gap-1 transition-colors"
                    >
                      <Trash2 className="w-3 h-3" /> {t("quranPage.clearAll")}
                    </button>
                  </div>
                  <div className="space-y-3">
                    {[...bookmarks].reverse().map((bm, i) => (
                      <motion.div
                        key={`${bm.surahNumber}-${bm.ayahNumberInSurah}`}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="rounded-xl border border-border bg-card p-5 hover:border-primary/20 transition-all cursor-pointer group"
                        onClick={() => goToBookmarkedAyah(bm.surahNumber)}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <span className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                              {bm.ayahNumberInSurah}
                            </span>
                            <div>
                              <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                                {bm.surahEnglishName}
                              </p>
                              <p className="text-xs text-muted-foreground">{bm.surahName}</p>
                            </div>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleBookmark({
                                surahNumber: bm.surahNumber,
                                surahName: bm.surahName,
                                surahEnglishName: bm.surahEnglishName,
                                ayahNumberInSurah: bm.ayahNumberInSurah,
                                ayahText: bm.ayahText,
                                translationText: bm.translationText,
                              });
                            }}
                            className="p-2 rounded-lg text-primary bg-primary/10 hover:bg-primary/20 transition-all"
                            title="Remove bookmark"
                          >
                            <Bookmark className="w-4 h-4 fill-current" />
                          </button>
                        </div>
                        <p className="font-display text-xl leading-loose text-foreground text-right mb-3" dir="rtl" lang="ar">
                          {bm.ayahText}
                        </p>
                        {bm.translationText && (
                          <p className="text-sm text-muted-foreground leading-relaxed border-t border-border pt-3">
                            {bm.translationText}
                          </p>
                        )}
                      </motion.div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* Quran Reader Tab */}
          {tab === "quran" && (
            <div className="max-w-3xl mx-auto space-y-4">
              <SurahSelector selectedSurah={selectedSurah} onSelect={setSelectedSurah} />

              <div className="grid sm:grid-cols-2 gap-3">
                <ReciterSelector selected={reciter} onSelect={setReciter} />
                <TafsirSelector selected={tafsirEdition} onSelect={setTafsirEdition} />
              </div>

              {surahData && !loading && (
                <AudioControls isPlaying={isPlaying} progress={progress} currentAyah={currentAyah} totalAyahs={surahData.ayahs.length} reciterName={RECITERS.find((r) => r.identifier === reciter)?.englishName} onTogglePlay={togglePlay} onStop={stop} />
              )}
              {surahData && !loading && selectedSurah !== 1 && selectedSurah !== 9 && (
                <div className="text-center py-4">
                  <p className="font-arabic text-3xl text-accent" dir="rtl" lang="ar">بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</p>
                  <div className="gold-line max-w-48 mx-auto mt-3" />
                </div>
              )}
              {loading && (
                <div className="flex flex-col items-center justify-center py-20 gap-3">
                  <Loader2 className="w-8 h-8 text-primary animate-spin" />
                  <p className="text-sm text-muted-foreground">{t("quranPage.loadingSurah")}</p>
                </div>
              )}
              {!loading && surahData && (
                <AyahList
                  surahData={surahData}
                  translations={translations}
                  selectedSurah={selectedSurah}
                  currentAyah={currentAyah}
                  isBookmarked={isBookmarked}
                  playAyah={playAyah}
                  toggleBookmark={toggleBookmark}
                  saveProgress={saveProgress}
                />
              )}
            </div>
          )}

          {/* Hadith Tab */}
          {tab === "hadith" && (
            selectedHadith ? (
              <HadithCollectionView
                collection={selectedHadith}
                onBack={() => setSelectedHadith(null)}
              />
            ) : (
              <div className="grid sm:grid-cols-2 gap-6 max-w-3xl mx-auto">
                {HADITH_COLLECTIONS.map((h, i) => (
                  <motion.button
                    type="button"
                    key={h.key}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    onClick={() => setSelectedHadith(h)}
                    className="islamic-card p-6 hover-lift cursor-pointer group text-left"
                  >
                    <p className="font-arabic text-lg text-accent/70 mb-1 text-right" dir="rtl" lang="ar">{h.arabic}</p>
                    <h3 className="font-display text-xl font-bold text-foreground mb-1 group-hover:text-primary transition-colors">{h.name}</h3>
                    <p className="text-sm text-accent font-medium mb-2">{h.compiler}</p>
                    <p className="text-sm text-muted-foreground mb-3">{h.description}</p>
                    <span className="text-xs text-muted-foreground bg-muted px-2.5 py-1 rounded-full">{h.count} {t("quranPage.hadithCount")}</span>
                  </motion.button>
                ))}
              </div>
            )
          )}
        </div>
      </section>
    </Layout>
  );
};

export default QuranPage;
