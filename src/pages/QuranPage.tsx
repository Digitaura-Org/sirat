import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  BookMarked,
  BookOpen,
  Loader2,
  List,
  Bookmark,
  Trash2,
  Layers,
  CloudDownload,
  PlayCircle,
  Search,
  Settings2,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import Layout from "@/components/Layout";
import IslamicHeader from "@/components/IslamicHeader";
import OfflineQuranView from "@/components/OfflineQuranView";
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
import {
  RECITERS,
  SurahData,
  TranslationAyah,
  defaultEditionForLanguage,
  fetchSurah,
  fetchTranslation,
  getReciterLabel,
} from "@/lib/quranApi";
import {
  HADITH_COLLECTIONS,
  HadithCollectionInfo,
  getHadithCollectionCompiler,
  getHadithCollectionDescription,
  getHadithCollectionTitle,
} from "@/lib/hadithApi";
import HadithCollectionView from "@/components/HadithCollectionView";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";

type PrimaryMode = "quran" | "hadith";
type QuranTab = "browse" | "read" | "search" | "saved" | "downloads";
type BrowseMode = "surah" | "juz";

interface AyahListProps {
  surahData: SurahData;
  translations: TranslationAyah[];
  selectedSurah: number;
  currentAyah: number | null;
  isBookmarked: (surah: number, ayah: number) => boolean;
  playAyah: (i: number) => void;
  toggleBookmark: (b: {
    surahNumber: number;
    surahName: string;
    surahEnglishName: string;
    ayahNumberInSurah: number;
    ayahText: string;
    translationText?: string;
  }) => void;
  saveProgress: (data: {
    surahNumber: number;
    surahName: string;
    surahEnglishName: string;
    ayahNumber: number;
  }) => void;
  isArabic: boolean;
  highlightAyah: number | null;
}

const AyahList = ({
  surahData,
  translations,
  selectedSurah,
  currentAyah,
  isBookmarked,
  playAyah,
  toggleBookmark,
  saveProgress,
  isArabic,
  highlightAyah,
}: AyahListProps) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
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
    cards.forEach((c) => observer.observe(c));
    return () => observer.disconnect();
  }, [surahData, selectedSurah, saveProgress]);

  return (
    <div className="space-y-4" ref={containerRef}>
      {surahData.ayahs.map((ayah, i) => (
        <div
          key={ayah.number}
          id={`ayah-${ayah.numberInSurah}`}
          data-ayah={ayah.numberInSurah}
          className={`scroll-mt-28 rounded-xl transition-shadow duration-700 ${
            highlightAyah === ayah.numberInSurah ? "ring-2 ring-accent ring-offset-2 ring-offset-background" : ""
          }`}
        >
          <AyahCard
            ayah={ayah}
            translation={translations[i]}
            index={i}
            isActive={currentAyah === i}
            isBookmarked={isBookmarked(selectedSurah, ayah.numberInSurah)}
            surahName={isArabic ? surahData.name : surahData.englishName}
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

/** `/quran/18`, `/quran/2/255` (or the older `/quran?surah=18`) deep-link into a surah or ayah. */
function surahFromUrl(): number | null {
  if (typeof window === "undefined") return null;
  const fromPath = window.location.pathname.match(/^\/quran\/(\d{1,3})/);
  const n = Number(fromPath ? fromPath[1] : new URLSearchParams(window.location.search).get("surah"));
  return Number.isInteger(n) && n >= 1 && n <= 114 ? n : null;
}

function parseAyahParam(v: string | undefined): number | null {
  const n = Number(v);
  return Number.isInteger(n) && n >= 1 && n <= 286 ? n : null;
}

function queryFromUrl(): string {
  if (typeof window === "undefined") return "";
  return new URLSearchParams(window.location.search).get("q")?.trim() || "";
}

function initialQuranTab(): QuranTab {
  if (queryFromUrl()) return "search";
  if (surahFromUrl()) return "read";
  try {
    const raw = localStorage.getItem("sirat-reading-progress");
    return raw ? "read" : "browse";
  } catch {
    return "browse";
  }
}

function initialSurah(): number {
  const fromUrl = surahFromUrl();
  if (fromUrl) return fromUrl;
  try {
    const raw = localStorage.getItem("sirat-reading-progress");
    if (!raw) return 1;
    const parsed = JSON.parse(raw);
    return typeof parsed?.surahNumber === "number" ? parsed.surahNumber : 1;
  } catch {
    return 1;
  }
}

const QuranPage = () => {
  const [primary, setPrimary] = useState<PrimaryMode>("quran");
  const [quranTab, setQuranTab] = useState<QuranTab>(initialQuranTab);
  const [browseMode, setBrowseMode] = useState<BrowseMode>("surah");
  const [selectedSurah, setSelectedSurah] = useState(initialSurah);
  const [surahData, setSurahData] = useState<SurahData | null>(null);
  const [translations, setTranslations] = useState<TranslationAyah[]>([]);
  const [loading, setLoading] = useState(false);
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language?.startsWith("ar");
  const [reciter, setReciter] = useState("ar.alafasy");
  const [tafsirEdition, setTafsirEdition] = useState(() =>
    defaultEditionForLanguage(
      typeof localStorage !== "undefined" && localStorage.getItem("lang")?.startsWith("ar")
        ? "ar"
        : "en"
    )
  );
  const [selectedHadith, setSelectedHadith] = useState<HadithCollectionInfo | null>(null);

  useEffect(() => {
    setTafsirEdition(defaultEditionForLanguage(isArabic ? "ar" : "en"));
  }, [isArabic]);

  // Follow `/quran/:surah/:ayah` and `?surah=` changes while already on this page (e.g. from global search).
  const { search, pathname } = useLocation();
  const navigate = useNavigate();
  const params = useParams<{ surah?: string; ayah?: string }>();
  const [targetAyah, setTargetAyah] = useState<number | null>(() => parseAyahParam(params.ayah));
  const [highlightAyah, setHighlightAyah] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState(queryFromUrl);
  useEffect(() => {
    const q = new URLSearchParams(search).get("q")?.trim();
    if (q) {
      setSearchQuery(q);
      setPrimary("quran");
      setQuranTab("search");
    }
  }, [search]);
  useEffect(() => {
    const n = Number(params.surah ?? new URLSearchParams(search).get("surah"));
    if (Number.isInteger(n) && n >= 1 && n <= 114) {
      setSelectedSurah(n);
      setPrimary("quran");
      setQuranTab("read");
      setTargetAyah(parseAyahParam(params.ayah));
    }
  }, [search, params.surah, params.ayah]);

  const { currentAyah, isPlaying, progress, playAyah, togglePlay, stop } = useAudioPlayer(
    surahData?.ayahs ?? []
  );

  const { bookmarks, isBookmarked, toggleBookmark, clearAll } = useAyahBookmarks();
  const { progress: readingProgress, saveProgress } = useReadingProgress();

  useEffect(() => {
    if (primary !== "quran" || quranTab !== "read") return;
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
  }, [selectedSurah, primary, quranTab, reciter, tafsirEdition, stop]);

  const openSurah = (num: number, ayah?: number) => {
    setSelectedSurah(num);
    setPrimary("quran");
    setQuranTab("read");
    setTargetAyah(ayah ?? null);
    navigate(ayah ? `/quran/${num}/${ayah}` : `/quran/${num}`);
  };

  // Keep the address bar on the surah being read, so it can be bookmarked or shared.
  useEffect(() => {
    const reading = primary === "quran" && quranTab === "read";
    if (reading) {
      const onSurah = pathname === `/quran/${selectedSurah}` || pathname.startsWith(`/quran/${selectedSurah}/`);
      if (!onSurah) {
        navigate(`/quran/${selectedSurah}`, { replace: true });
      }
    } else if (pathname !== "/quran") {
      navigate(quranTab === "search" && searchQuery ? `/quran?q=${encodeURIComponent(searchQuery)}` : "/quran", { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [primary, quranTab, selectedSurah]);

  // Scroll to and briefly highlight a linked ayah once the surah has loaded.
  useEffect(() => {
    if (loading || !surahData || !targetAyah || surahData.number !== selectedSurah) return;
    const target = targetAyah;
    const jump = () => {
      const el = document.getElementById(`ayah-${target}`);
      if (!el) return;
      // Land just below the sticky site header + reader toolbar.
      const bar = document.querySelector<HTMLElement>("[data-reader-toolbar]");
      const offset = bar ? bar.offsetHeight + (parseFloat(getComputedStyle(bar).top) || 0) + 12 : 96;
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset });
    };
    // Jump (no smooth scroll: it can be hundreds of cards away), then re-align once the cards have animated in.
    const id = window.requestAnimationFrame(() => {
      jump();
      setHighlightAyah(target);
    });
    const settle = window.setTimeout(() => {
      jump();
      setTargetAyah(null);
    }, 700);
    return () => {
      window.cancelAnimationFrame(id);
      window.clearTimeout(settle);
    };
  }, [loading, surahData, targetAyah, selectedSurah]);

  useEffect(() => {
    if (!highlightAyah) return;
    const id = window.setTimeout(() => setHighlightAyah(null), 6000);
    return () => window.clearTimeout(id);
  }, [highlightAyah]);

  const showQuran = (tab: QuranTab, mode?: BrowseMode) => {
    setPrimary("quran");
    setQuranTab(tab);
    if (mode) setBrowseMode(mode);
  };
  const sectionNav = [
    { id: "surahs", label: t("quranPage.surahListTab"), icon: List, active: primary === "quran" && quranTab === "browse" && browseMode === "surah", onSelect: () => showQuran("browse", "surah") },
    { id: "juz", label: t("quranPage.juzTab"), icon: Layers, active: primary === "quran" && quranTab === "browse" && browseMode === "juz", onSelect: () => showQuran("browse", "juz") },
    { id: "read", label: t("quranPage.readTab"), icon: BookOpen, active: primary === "quran" && quranTab === "read", onSelect: () => showQuran("read") },
    { id: "search", label: t("quranPage.searchTab"), icon: Search, active: primary === "quran" && quranTab === "search", onSelect: () => showQuran("search") },
    { id: "saved", label: t("quranPage.savedTab"), icon: Bookmark, active: primary === "quran" && quranTab === "saved", onSelect: () => showQuran("saved"), badge: bookmarks.length || 0 },
    { id: "downloads", label: t("offline.tab"), icon: CloudDownload, active: primary === "quran" && quranTab === "downloads", onSelect: () => showQuran("downloads") },
    {
      id: "hadith",
      label: t("quranPage.hadithTab"),
      icon: BookMarked,
      active: primary === "hadith",
      onSelect: () => {
        setPrimary("hadith");
        setSelectedHadith(null);
      },
    },
  ];

  return (
    <Layout>
      <section className="py-5 md:py-10 min-h-screen">
        <div className="container mx-auto px-4">
          <IslamicHeader
            compact
            title={t("quranPage.title")}
            subtitle={t("quranPage.subtitle")}
            arabicText="كِتَابٌ أَنزَلْنَاهُ إِلَيْكَ مُبَارَكٌ"
            className="mb-5"
          />

          {/* One row of sections: Surahs · Juz · Read · Search · Saved · Hadith */}
          <div
            role="tablist"
            aria-label={t("quranPage.title")}
            className="-mx-4 mb-4 flex gap-1.5 overflow-x-auto px-4 pb-1 no-scrollbar sm:mx-0 sm:px-0"
          >
            {sectionNav.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={item.active}
                  onClick={item.onSelect}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors ${
                    item.active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                  {item.badge ? (
                    <span
                      className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                        item.active ? "bg-primary-foreground/20 text-primary-foreground" : "bg-accent text-accent-foreground"
                      }`}
                    >
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          {primary === "quran" && (
            <>
              {/* Continue reading — always when progress exists */}
              {readingProgress && quranTab === "browse" && (
                <motion.button
                  type="button"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={() => openSurah(readingProgress.surahNumber, readingProgress.ayahNumber)}
                  className="mb-4 flex w-full items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 text-start transition-colors hover:border-primary/40 group"
                >
                  <PlayCircle className="h-7 w-7 shrink-0 text-primary" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                      {t("quranPage.continueReading")}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {isArabic ? readingProgress.surahName : readingProgress.surahEnglishName}
                      {" — "}
                      {t("home.ayah")} {readingProgress.ayahNumber}
                    </p>
                  </div>
                </motion.button>
              )}

              {/* Browse */}
              {quranTab === "browse" && (
                <div className="space-y-4">
                  {browseMode === "surah" ? (
                    <SurahListView onSelect={openSurah} />
                  ) : (
                    <JuzListView onSelectSurah={openSurah} />
                  )}
                </div>
              )}

              {/* Search */}
              {quranTab === "downloads" && (
                <OfflineQuranView reciter={reciter} translation={tafsirEdition} onOpenSurah={(n) => openSurah(n)} />
              )}

              {quranTab === "search" && <QuranSearchView key={searchQuery} initialQuery={searchQuery} onSelectAyah={openSurah} translationEdition={tafsirEdition} />}

              {/* Saved */}
              {quranTab === "saved" && (
                <div className="mx-auto max-w-3xl space-y-4">
                  {bookmarks.length === 0 ? (
                    <div className="py-20 text-center">
                      <Bookmark className="mx-auto mb-4 h-12 w-12 text-muted-foreground/40" />
                      <p className="font-medium text-muted-foreground">{t("quranPage.noSavedAyahs")}</p>
                      <p className="mt-1 text-sm text-muted-foreground/70">
                        {t("quranPage.noSavedAyahsHint")}
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-muted-foreground">
                          {bookmarks.length} {t("quranPage.savedAyahs")}
                        </p>
                        <button
                          type="button"
                          onClick={clearAll}
                          className="flex items-center gap-1 text-xs text-destructive transition-colors hover:text-destructive/80"
                        >
                          <Trash2 className="h-3 w-3" /> {t("quranPage.clearAll")}
                        </button>
                      </div>
                      <div className="space-y-3">
                        {[...bookmarks].reverse().map((bm, i) => (
                          <motion.div
                            key={`${bm.surahNumber}-${bm.ayahNumberInSurah}`}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className="group cursor-pointer rounded-xl border border-border bg-card p-5 transition-all hover:border-primary/20"
                            onClick={() => openSurah(bm.surahNumber, bm.ayahNumberInSurah)}
                          >
                            <div className="mb-3 flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
                                  {bm.ayahNumberInSurah}
                                </span>
                                <div>
                                  {isArabic ? (
                                    <p
                                      className="text-sm font-semibold text-foreground transition-colors group-hover:text-primary font-arabic"
                                      dir="rtl"
                                      lang="ar"
                                    >
                                      {bm.surahName}
                                    </p>
                                  ) : (
                                    <p className="text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
                                      {bm.surahEnglishName}
                                    </p>
                                  )}
                                </div>
                              </div>
                              <button
                                type="button"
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
                                className="rounded-lg bg-primary/10 p-2 text-primary transition-all hover:bg-primary/20"
                                title="Remove bookmark"
                              >
                                <Bookmark className="h-4 w-4 fill-current" />
                              </button>
                            </div>
                            <p
                              className="font-display mb-3 text-right text-xl leading-loose text-foreground"
                              dir="rtl"
                              lang="ar"
                            >
                              {bm.ayahText}
                            </p>
                            {bm.translationText && (
                              <p className="border-t border-border pt-3 text-sm leading-relaxed text-muted-foreground">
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

              {/* Read */}
              {quranTab === "read" && (
                <div className="mx-auto max-w-3xl space-y-4">
                  <div data-reader-toolbar className="sticky top-16 z-30 -mx-1 space-y-2 rounded-2xl border border-border bg-background p-2">
                    <div className="flex items-start gap-2">
                      <div className="min-w-0 flex-1">
                        <SurahSelector selectedSurah={selectedSurah} onSelect={(n) => openSurah(n)} />
                      </div>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            className="mt-0.5 h-[3.25rem] w-11 shrink-0 rounded-lg"
                            aria-label={t("quranPage.readerSettings")}
                          >
                            <Settings2 className="h-4 w-4" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent align="end" className="w-80 space-y-4 p-4">
                          <p className="text-sm font-semibold text-foreground">
                            {t("quranPage.readerSettings")}
                          </p>
                          <TafsirSelector selected={tafsirEdition} onSelect={setTafsirEdition} compact />
                        </PopoverContent>
                      </Popover>
                    </div>
                    <ReciterSelector selected={reciter} onSelect={setReciter} toolbar />

                    {surahData && !loading && (
                      <AudioControls
                        compact
                        isPlaying={isPlaying}
                        progress={progress}
                        currentAyah={currentAyah}
                        totalAyahs={surahData.ayahs.length}
                        reciterName={(() => {
                          const r = RECITERS.find((x) => x.identifier === reciter);
                          return r ? getReciterLabel(r, !!isArabic) : undefined;
                        })()}
                        onTogglePlay={togglePlay}
                        onStop={stop}
                      />
                    )}
                  </div>

                  {surahData && !loading && (
                    <header className="rounded-2xl border-2 border-brass/60 bg-card p-1.5">
                      <div className="rounded-xl border border-brass/40 px-4 py-5 text-center">
                        <p className="font-arabic text-3xl leading-snug text-foreground" dir="rtl" lang="ar">
                          {surahData.name}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {isArabic ? null : (
                            <>
                              <span className="font-semibold text-foreground">{surahData.englishName}</span>
                              {" · "}
                              {surahData.englishNameTranslation}
                              {" · "}
                            </>
                          )}
                          <span className="tabular-nums">
                            {surahData.numberOfAyahs} {t("quranPage.ayahs")}
                          </span>
                        </p>
                        {selectedSurah !== 1 && selectedSurah !== 9 && (
                          <>
                            <div className="rule-brass mx-auto my-4 max-w-40" />
                            <p className="font-arabic text-2xl text-accent" dir="rtl" lang="ar">
                              بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ
                            </p>
                          </>
                        )}
                      </div>
                    </header>
                  )}

                  {loading && (
                    <div className="flex flex-col items-center justify-center gap-3 py-20">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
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
                      isArabic={!!isArabic}
                      highlightAyah={highlightAyah}
                    />
                  )}
                </div>
              )}
            </>
          )}

          {/* Hadith */}
          {primary === "hadith" &&
            (selectedHadith ? (
              <HadithCollectionView
                collection={selectedHadith}
                onBack={() => setSelectedHadith(null)}
              />
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {HADITH_COLLECTIONS.map((h, i) => (
                  <motion.button
                    type="button"
                    key={h.key}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    onClick={() => setSelectedHadith(h)}
                    className="group cursor-pointer rounded-2xl border border-border bg-card p-6 text-start transition-colors hover:border-primary/40"
                  >
                    <h3
                      className={`font-display mb-1 text-xl font-bold text-foreground transition-colors group-hover:text-primary ${
                        isArabic ? "font-arabic" : ""
                      }`}
                      dir={isArabic ? "rtl" : undefined}
                      lang={isArabic ? "ar" : undefined}
                    >
                      {getHadithCollectionTitle(h, !!isArabic)}
                    </h3>
                    <p className="mb-2 text-sm font-medium text-accent">
                      {getHadithCollectionCompiler(h, !!isArabic)}
                    </p>
                    <p className="mb-3 text-sm text-muted-foreground">
                      {getHadithCollectionDescription(h, !!isArabic)}
                    </p>
                    <span className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                      {h.count} {t("quranPage.hadithCount")}
                    </span>
                  </motion.button>
                ))}
              </div>
            ))}
        </div>
      </section>
    </Layout>
  );
};

export default QuranPage;
