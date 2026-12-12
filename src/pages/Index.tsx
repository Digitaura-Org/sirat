import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Lightbulb, ArrowRight, MapPin, Timer,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import Layout from "@/components/Layout";
import HomeQuickActions from "@/components/HomeQuickActions";
import PrayerSkyScene from "@/components/PrayerSkyScene";
import LocationPicker, { useLocationLabel } from "@/components/LocationPicker";
import kidsImg from "@/assets/kids-learning.png";
import { useContent, useSettings } from "@/hooks/useContent";
import { usePrayerHeroImage } from "@/hooks/usePrayerHeroImage";
import { isHiddenPath } from "@/lib/hiddenSections";
import { PRAYER_ARABIC } from "@/lib/prayerPeriod";
import {
  DEFAULT_MODULE_IMAGES,
  HOME_MODULE_KEYS,
  HOME_MODULE_NAV_KEYS,
  HOME_MODULE_PATHS,
  type HomeModuleKey,
  resolveModuleImage,
} from "@/lib/homeModules";

interface SiteSettings {
  moduleImages?: Partial<Record<HomeModuleKey, string>>;
}

interface DailyItem {
  id?: string;
  category: string;
  categoryAr?: string;
  text: string;
  arabic: string;
  source: string;
}

const Index = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language?.startsWith("ar");
  const [pickerOpen, setPickerOpen] = useState(false);
  const { label: locationLabel, approximate } = useLocationLabel();
  const {
    timings: prayerTimings,
    timezone: prayerTimezone,
    nextPrayer,
    nextPrayerTime,
    countdown,
    followingPrayer,
    followingPrayerTime,
    loading: prayerLoading,
  } = usePrayerHeroImage();
  const nextPrayerLabel = isArabic ? PRAYER_ARABIC[nextPrayer] : nextPrayer;
  const followingPrayerLabel = followingPrayer
    ? isArabic
      ? PRAYER_ARABIC[followingPrayer]
      : followingPrayer
    : "";

  const { data: siteSettings } = useSettings<SiteSettings>({});
  const modules = HOME_MODULE_KEYS.filter((key) => !isHiddenPath(HOME_MODULE_PATHS[key])).map((key) => ({
    key,
    label: t(`nav.${HOME_MODULE_NAV_KEYS[key]}`),
    path: HOME_MODULE_PATHS[key],
    image: resolveModuleImage(key, siteSettings?.moduleImages),
  }));

  const fallbackKnowledge: DailyItem[] = [
    { category: t("dailyKnowledge.hadithCategory"), text: "\"The best among you are those who learn the Quran and teach it.\"", arabic: "خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ", source: "Sahih al-Bukhari" },
    { category: t("dailyKnowledge.duaCategory"), text: "My Lord, increase me in knowledge.", arabic: "رَبِّ زِدْنِي عِلْمًا", source: "Quran 20:114" },
    { category: t("dailyKnowledge.reminderCategory"), text: "Seeking knowledge is an obligation upon every Muslim.", arabic: "طَلَبُ الْعِلْمِ فَرِيضَةٌ عَلَى كُلِّ مُسْلِمٍ", source: "Ibn Majah" },
  ];

  const { data: dailyKnowledge = fallbackKnowledge } = useContent<DailyItem>("dailyKnowledge", fallbackKnowledge);

  return (
    <Layout>
      {/* Hero — background follows current prayer period */}
      <section className="relative overflow-hidden min-h-[35vh] flex items-center mx-3 my-4 sm:m-5 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl">
        <div className="absolute inset-0">
          <PrayerSkyScene times={prayerTimings} timezone={prayerTimezone} className="absolute inset-0" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.38)_0%,rgba(0,0,0,0.12)_55%,transparent_80%)]" />
        </div>
        <div className="container mx-auto px-4 relative z-10 py-16">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-xl mx-auto text-center text-white [text-shadow:0_2px_14px_rgba(0,0,0,0.45)]"
          >
            {prayerLoading ? (
              <div className="space-y-3">
                <div className="h-8 w-56 mx-auto rounded bg-white/15 animate-pulse" />
                <div className="h-12 w-36 mx-auto rounded bg-white/15 animate-pulse" />
                <div className="h-6 w-28 mx-auto rounded bg-white/15 animate-pulse" />
              </div>
            ) : (
              <>
                <p className="text-xs md:text-sm uppercase tracking-[0.2em] text-white/75 mb-1">
                  {t("prayerTimes.nextPrayer")}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 mb-3">
                  <h1
                    className={`text-4xl md:text-5xl font-bold tracking-tight ${isArabic ? "font-arabic" : "font-display"}`}
                    dir={isArabic ? "rtl" : undefined}
                    lang={isArabic ? "ar" : undefined}
                  >
                    {nextPrayerLabel}
                  </h1>
                  <button
                    type="button"
                    onClick={() => setPickerOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-black/20 px-3 py-1 text-sm md:text-base text-white/90 backdrop-blur-sm hover:bg-black/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    aria-label={`${t("location.change")}: ${locationLabel}`}
                  >
                    <MapPin className="w-4 h-4 shrink-0" />
                    <span>{locationLabel}</span>
                    {approximate && <span className="text-xs text-white/70">· {t("location.approximate")}</span>}
                    <span className="text-xs underline underline-offset-2 text-white/80">{t("location.change")}</span>
                  </button>
                </div>

                <p className="font-mono text-5xl md:text-6xl font-semibold tabular-nums tracking-wide mb-3">
                  {nextPrayerTime || "--:--"}
                </p>

                {countdown && (
                  <p className="inline-flex items-center gap-2 text-lg md:text-xl text-white/90 mb-6">
                    <Timer className="w-5 h-5" />
                    <span className="opacity-80">{t("prayerTimes.remaining")}</span>
                    <span className="font-mono tabular-nums font-semibold">{countdown}</span>
                  </p>
                )}

                {followingPrayer && (
                  <p className="inline-block rounded-full bg-black/35 px-3 py-1 text-sm md:text-base text-white/85 backdrop-blur-sm">
                    {t("prayerTimes.then")}:{" "}
                    <span
                      className={`font-semibold text-white ${isArabic ? "font-arabic" : ""}`}
                      dir={isArabic ? "rtl" : undefined}
                      lang={isArabic ? "ar" : undefined}
                    >
                      {followingPrayerLabel}
                    </span>
                    {followingPrayerTime && (
                      <span className="font-mono ms-2 tabular-nums">{followingPrayerTime}</span>
                    )}
                  </p>
                )}
              </>
            )}
          </motion.div>
        </div>
      </section>
      <LocationPicker open={pickerOpen} onOpenChange={setPickerOpen} />

      <HomeQuickActions />

      {/* App modules — horizontal scroll */}
      <section className="pt-2 pb-6">
        <div className="container mx-auto px-4 mb-3">
          <h2 className="font-display text-lg font-bold text-foreground">
            {t("sections.exploreTitle")}
          </h2>
          <p className="text-sm text-muted-foreground">{t("sections.exploreSubtitle")}</p>
        </div>
        <div
          className="flex gap-3 overflow-x-auto px-4 pb-2 scroll-smooth snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          dir={isArabic ? "rtl" : "ltr"}
        >
          {modules.map((mod, i) => (
            <motion.div
              key={mod.path}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: Math.min(i * 0.04, 0.4) }}
              className="snap-start shrink-0"
            >
              <Link
                to={mod.path}
                className="islamic-card group flex w-[7.5rem] flex-col overflow-hidden transition-colors hover:border-primary/40"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
                  <img
                    src={mod.image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      // Fall back to the bundled illustration if a photo fails to load.
                      const img = e.currentTarget;
                      const fallback = DEFAULT_MODULE_IMAGES[mod.key].replace(/\.webp$/, ".svg");
                      if (!img.src.endsWith(fallback)) img.src = fallback;
                    }}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <span className="line-clamp-2 min-h-[2.25rem] px-2 py-2 text-center text-[11px] font-semibold leading-tight text-foreground">
                  {mod.label}
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Kids Preview */}
      <section className="py-20 bg-secondary islamic-stars-pattern">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="text-accent font-semibold text-sm uppercase tracking-wider">{t("kids.forYoungMinds")}</span>
              <h2 className="font-display text-4xl font-bold text-foreground mt-2 mb-4">{t("kids.title")}</h2>
              <p className="text-muted-foreground leading-relaxed mb-6">{t("kids.description")}</p>
              <Link
                to="/kids"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity shadow-md"
              >
                {t("kids.enterKidsZone")} <ArrowRight className="w-5 h-5 rtl:rotate-180" />
              </Link>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="flex justify-center"
            >
              <img src={kidsImg} alt="Kids learning Islam" className="w-80 animate-float drop-shadow-xl" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Daily Knowledge */}
      <section className="py-20 islamic-geo-pattern">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <Lightbulb className="w-8 h-8 text-accent mx-auto mb-3" />
            <h2 className="font-display text-4xl font-bold text-foreground mb-3">{t("dailyKnowledge.title")}</h2>
            <div className="ornamental-divider max-w-xs mx-auto">
              <span className="text-accent text-sm">✦</span>
            </div>
          </motion.div>
          <div className="grid sm:grid-cols-3 gap-6">
            {dailyKnowledge.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="islamic-card p-6 text-center group hover-lift"
              >
                <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-4">
                  {isArabic ? item.categoryAr || item.category : item.category}
                </span>
                {item.arabic ? (
                  <p className="font-arabic text-xl text-accent mb-3 leading-relaxed" dir="rtl" lang="ar">
                    {item.arabic}
                  </p>
                ) : null}
                {!isArabic || !item.arabic ? (
                  <p className="font-display text-base text-foreground leading-relaxed mb-3">{item.text}</p>
                ) : item.text ? (
                  <p className="text-sm text-muted-foreground leading-relaxed mb-3">{item.text}</p>
                ) : null}
                <p className="text-sm text-muted-foreground">— {item.source}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Index;
