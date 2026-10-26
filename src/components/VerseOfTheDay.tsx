import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { BookOpen, RefreshCw, Share2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import ShareAyahDialog from "./ShareAyahDialog";

interface Verse {
  arabic: string;
  translation: string;
  surahName: string;
  surahEnglish: string;
  ayahNumber: number;
  surahNumber: number;
}

const VerseOfTheDay = () => {
  const [verse, setVerse] = useState<Verse | null>(null);
  const [loading, setLoading] = useState(true);
  const [shareOpen, setShareOpen] = useState(false);
  const ayahRef = useRef<number | null>(null);
  const { t } = useTranslation();

  const fetchVerse = async (another = false) => {
    setLoading(true);
    try {
      let ayahNumber: number;
      if (!another || ayahRef.current == null) {
        const now = new Date();
        const start = new Date(now.getFullYear(), 0, 0);
        const dayOfYear = Math.floor((now.getTime() - start.getTime()) / 86400000);
        ayahNumber = (dayOfYear % 6236) + 1;
      } else {
        ayahNumber = ayahRef.current;
        while (ayahNumber === ayahRef.current) {
          ayahNumber = Math.floor(Math.random() * 6236) + 1;
        }
      }
      ayahRef.current = ayahNumber;

      const [arRes, enRes] = await Promise.all([
        fetch(`https://api.alquran.cloud/v1/ayah/${ayahNumber}/ar.alafasy`),
        fetch(`https://api.alquran.cloud/v1/ayah/${ayahNumber}/en.asad`),
      ]);

      const arData = (await arRes.json()).data;
      const enData = (await enRes.json()).data;

      setVerse({
        arabic: arData.text,
        translation: enData.text,
        surahName: arData.surah.name,
        surahEnglish: arData.surah.englishName,
        ayahNumber: arData.numberInSurah,
        surahNumber: arData.surah.number,
      });
    } catch {
      setVerse({
        arabic: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
        translation: "In the name of God, The Most Gracious, The Dispenser of Grace.",
        surahName: "الفاتحة",
        surahEnglish: "Al-Fatiha",
        ayahNumber: 1,
        surahNumber: 1,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVerse();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="islamic-card overflow-hidden"
    >
      <div className="gradient-gold p-5 text-accent-foreground">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            <h3 className="font-display text-lg font-bold">{t("verseOfDay.title")}</h3>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setShareOpen(true)}
              disabled={!verse}
              className="p-1.5 rounded-md hover:bg-accent-foreground/10 transition-colors disabled:opacity-40"
              title="Share on social media"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => fetchVerse(true)}
              className="p-1.5 rounded-md hover:bg-accent-foreground/10 transition-colors"
              aria-label={t("verseOfDay.refresh")}
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>
        <p className="text-xs opacity-80">{t("verseOfDay.arabic")}</p>
      </div>

      <div className="p-5">
        {loading ? (
          <div className="space-y-3">
            <div className="h-6 w-full bg-muted animate-pulse rounded" />
            <div className="h-6 w-3/4 bg-muted animate-pulse rounded mx-auto" />
            <div className="h-4 w-full bg-muted animate-pulse rounded mt-4" />
            <div className="h-4 w-5/6 bg-muted animate-pulse rounded" />
          </div>
        ) : verse ? (
          <>
            <p className="font-arabic text-xl leading-[2.2] text-foreground text-right mb-4" dir="rtl" lang="ar">
              {verse.arabic}
            </p>
            <div className="border-t border-border pt-3">
              <p className="text-sm text-muted-foreground leading-relaxed mb-3">{verse.translation}</p>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="font-arabic">{verse.surahName}</span>
                <span>{verse.surahEnglish} ({verse.surahNumber}:{verse.ayahNumber})</span>
              </div>
            </div>
          </>
        ) : null}
      </div>
      <ShareAyahDialog
        open={shareOpen}
        onOpenChange={setShareOpen}
        options={
          shareOpen && verse
            ? {
                arabic: verse.arabic,
                translation: verse.translation,
                surahName: verse.surahEnglish,
                ayahNumber: verse.ayahNumber,
              }
            : null
        }
      />
    </motion.div>
  );
};

export default VerseOfTheDay;
