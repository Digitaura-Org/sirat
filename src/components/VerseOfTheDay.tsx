import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { BookOpen, RefreshCw } from "lucide-react";
import { useTranslation } from "react-i18next";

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
  const { t } = useTranslation();

  const fetchVerse = async () => {
    setLoading(true);
    try {
      const now = new Date();
      const start = new Date(now.getFullYear(), 0, 0);
      const dayOfYear = Math.floor((now.getTime() - start.getTime()) / 86400000);
      const ayahNumber = (dayOfYear % 6236) + 1;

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
          <button
            onClick={fetchVerse}
            className="p-1.5 rounded-md hover:bg-accent-foreground/10 transition-colors"
            aria-label={t("verseOfDay.refresh")}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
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
    </motion.div>
  );
};

export default VerseOfTheDay;
