import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { BookOpen, CalendarCheck, Pause, Play, Radio, Star } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useReadingProgress } from "@/hooks/useReadingProgress";
import { useRadio } from "@/contexts/RadioContext";
import { FALLBACK_STATIONS } from "@/lib/radioApi";

function khatmahPercent(): number | null {
  try {
    const raw = localStorage.getItem("sirat-khatmah-plan");
    if (!raw) return null;
    const plan = JSON.parse(raw) as { days: number; completed: number[] };
    return Math.round((plan.completed.length / plan.days) * 100);
  } catch {
    return null;
  }
}

/** Home-screen shortcuts: resume reading, live radio, khatmah progress, 99 names. */
const HomeQuickActions = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language?.startsWith("ar");
  const { progress } = useReadingProgress();
  const radio = useRadio();
  const khatmah = khatmahPercent();
  const radioPlaying = radio.status === "playing";
  const mainStation = FALLBACK_STATIONS[0];

  const cardBase =
    "group relative flex h-full flex-col justify-between gap-3 overflow-hidden rounded-2xl border border-border bg-card p-4 shadow-soft transition-all hover:-translate-y-0.5 hover:border-primary/40";

  return (
    <section className="container mx-auto px-4 pb-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {/* Continue reading */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <Link to={progress ? `/quran?surah=${progress.surahNumber}` : "/quran"} className={cardBase}>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <BookOpen className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-xs font-medium text-muted-foreground">
                {progress ? t("home.continueReading") : t("home.startReading")}
              </span>
              <span className={`block truncate font-semibold text-foreground ${isArabic ? "font-arabic text-lg" : ""}`}>
                {progress ? (isArabic ? progress.surahName : progress.surahEnglishName) : t("nav.quranShort")}
              </span>
              {progress && (
                <span className="text-xs text-muted-foreground">
                  {t("home.ayah")} {progress.ayahNumber}
                </span>
              )}
            </span>
          </Link>
        </motion.div>

        {/* Live radio */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="gradient-night relative flex h-full flex-col justify-between gap-3 overflow-hidden rounded-2xl p-4 text-white shadow-soft">
            <span className="islamic-geo-pattern pointer-events-none absolute inset-0 opacity-50" aria-hidden />
            <div className="relative flex items-start justify-between">
              <Link
                to="/radio"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-lantern"
                aria-label={t("nav.radio")}
              >
                {radioPlaying ? (
                  <span className="eq-bars" aria-hidden><span /><span /><span /></span>
                ) : (
                  <Radio className="h-5 w-5" />
                )}
              </Link>
              <button
                type="button"
                onClick={() => (radio.station ? radio.toggle() : radio.play(mainStation))}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-emerald shadow transition-transform active:scale-95"
                aria-label={radioPlaying ? t("radio.pause") : t("radio.play")}
              >
                {radioPlaying ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current ms-0.5" />}
              </button>
            </div>
            <Link to="/radio" className="relative">
              <span className="flex items-center gap-1.5 text-xs font-medium text-white/70">
                {radioPlaying && <span className="h-1.5 w-1.5 rounded-full bg-red-400 animate-pulse" />}
                {t("radio.liveRadio")}
              </span>
              <span className="block truncate font-semibold">{t("nav.radio")}</span>
            </Link>
          </div>
        </motion.div>

        {/* Khatmah */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <Link to="/khatmah" className={cardBase}>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/15 text-accent">
              <CalendarCheck className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-xs font-medium text-muted-foreground">{t("nav.khatmah")}</span>
              <span className="block font-semibold text-foreground">
                {khatmah == null ? t("home.planKhatmah") : t("home.khatmahProgress", { pct: khatmah })}
              </span>
              {khatmah != null && (
                <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-muted">
                  <span className="block h-full rounded-full bg-accent" style={{ width: `${khatmah}%` }} />
                </span>
              )}
            </span>
          </Link>
        </motion.div>

        {/* 99 Names */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Link to="/names" className={cardBase}>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Star className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-xs font-medium text-muted-foreground">{t("home.learnNames")}</span>
              <span className="block font-semibold text-foreground">{t("nav.names")}</span>
            </span>
            <span className="pointer-events-none absolute -bottom-3 end-2 font-arabic text-5xl text-primary/10 transition-colors group-hover:text-primary/20" aria-hidden>
              الله
            </span>
          </Link>
        </motion.div>
      </div>
    </section>
  );
};

export default HomeQuickActions;
